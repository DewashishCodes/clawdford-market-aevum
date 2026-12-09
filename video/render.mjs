// Render frames.html's timeline to MP4 with headless Chrome over the DevTools protocol (no dependencies).
// Usage: node video/render.mjs <out.mp4> [fps] [workers]
//        node video/render.mjs --stills <dir> <t1,t2,...>   (PNG stills at those times, for checking)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const stills = process.argv[2] === "--stills";
const out = stills ? process.argv[3] : (process.argv[2] ?? join(dir, "work", "film.mp4"));
const fps = stills ? 30 : Number(process.argv[3] ?? 30);
const workers = stills ? 1 : Number(process.argv[4] ?? 4);

// S1 plays the landing page's train clip frame by frame
const train = join(dir, "work", "train");
if (!existsSync(train) || readdirSync(train).length < 238) {
  mkdirSync(train, { recursive: true });
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", join(dir, "..", "docs", "assets", "Train_pulling_into_station_2e765ef8.mp4"),
    "-vf", "fps=30,scale=1920:1080:flags=lanczos", "-q:v", "3", join(train, "%04d.jpg")], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg could not extract the train frames");
}

async function open(k) {
  const port = 9333 + k;
  const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--allow-file-access-from-files",
    `--user-data-dir=${join(dir, "work", `cdp-prof-${k}`)}`, "--window-size=1920,1080", "about:blank"], { stdio: "ignore" });
  let targets;
  for (let i = 0; i < 100 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await new Promise((r) => setTimeout(r, 200)); }
  }
  if (!targets) { proc.kill(); throw new Error(`chrome ${k} did not start`); }
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id); });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Page.enable");
  await send("Page.navigate", { url: `${pathToFileURL(join(dir, "frames.html")).href}?T=0` });
  await evaluate(`new Promise(r=>{const go=()=>document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))).then(()=>{remeasure();r(1)});document.readyState==="complete"?go():addEventListener("load",go)})`);
  const shot = async (t, file) => {
    await evaluate(`Promise.resolve(renderAt(${t})).then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))`);
    // film frames as high-quality JPEG: 8,100 PNGs would need about 20 GB
    const { data } = await send("Page.captureScreenshot", file.endsWith(".jpg") ? { format: "jpeg", quality: 94 } : { format: "png" });
    writeFileSync(file, Buffer.from(data, "base64"));
  };
  return { proc, ws, evaluate, shot };
}

if (stills) {
  mkdirSync(out, { recursive: true });
  const b = await open(0);
  try {
    for (const t of process.argv[4].split(",")) await b.shot(Number(t), join(out, `t${t}.png`));
  } finally { b.ws.close(); b.proc.kill(); }
  console.log("ok");
} else {
  const frames = join(dir, "work", "frames");
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const bs = await Promise.all(Array.from({ length: workers }, (_, k) => open(k)));
  try {
    const dur = await bs[0].evaluate("REEL_DURATION");
    const n = Math.round(dur * fps);
    let next = 0, done = 0;
    const t0 = Date.now();
    await Promise.all(bs.map(async (b) => {
      for (let i = next++; i < n; i = next++) {
        await b.shot(i / fps, join(frames, `${String(i).padStart(5, "0")}.jpg`));
        if (++done % 150 === 0) console.log(`frame ${done}/${n}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      }
    }));
    const ff = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(fps), "-i", join(frames, "%05d.jpg"),
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", out], { stdio: "inherit" });
    if (ff.status !== 0) throw new Error("ffmpeg failed");
    console.log(`ok: ${n} frames, ${dur.toFixed(2)} s -> ${out}`);
  } finally {
    for (const b of bs) { b.ws.close(); b.proc.kill(); }
  }
}
