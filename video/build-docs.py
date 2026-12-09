"""Build docs/video/script.md and the storyboard page from video/shots.json.
Usage: python video/build-docs.py <storyboard-out-dir>"""
import html, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
data = json.loads((ROOT / "shots.json").read_text(encoding="utf8"))
shots = {s["id"]: s for s in data["shots"]}
WORLD = {"live": "Live capture", "market": "Market at dusk", "drawing": "Engineering sheet", "stage": "Product stage"}


def tc(sec):
    return f"{int(sec // 60)}:{int(sec % 60):02d}"


t = 0
for s in data["shots"]:
    s["start"], t = t, t + s["dur"]
    s["words"] = len(s["vo"].split())
total = t
words = sum(s["words"] for s in data["shots"])
assert tc(total) == data["runtime"], (tc(total), data["runtime"])
for s in data["shots"]:  # self-check: no shot asks for more than about 2.9 spoken words a second
    assert s["words"] / s["dur"] <= 2.9, (s["id"], s["words"], s["dur"])

# ---------- script.md ----------
md = [f"# Demo video script (draft 4)", "",
      f"Runtime {data['runtime']}, 1920x1080, 30 fps, music at {data['bpm']} BPM so every cut lands on a beat. "
      f"Voiceover {words} words, generated in ElevenLabs line by line, one clip per shot. "
      "Generated from `video/shots.json` by `video/build-docs.py`; edit the JSON, not this file.", "",
      "Pronunciation: tUSD8 \"tee U S D eight\", x402 \"x four oh two\", Aevum \"AY-vum\", Clawdford \"CLAWD-ford\", npx \"N P X\", MCP \"M C P\", EIP \"E I P\".", ""]
for ch in data["chapters"]:
    first = shots[ch["shots"][0]]
    last = shots[ch["shots"][-1]]
    md += [f"## {ch['name']} ({tc(first['start'])} to {tc(last['start'] + last['dur'])})", ""]
    for sid in ch["shots"]:
        s = shots[sid]
        md += [f"**{sid}, {tc(s['start'])}, {s['dur']} s, {WORLD[s['world']]}.** {s['what']}", "",
               f"> {s['vo']}", ""]
(ROOT.parent / "docs" / "video" / "script.md").write_text("\n".join(md), encoding="utf8")

# ---------- storyboard ----------
out = pathlib.Path(sys.argv[1])
(out / "img").mkdir(parents=True, exist_ok=True)
for s in data["shots"]:
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ROOT / "stills" / f"{s['id']}.png"),
                    "-vf", "scale=1600:-1", "-q:v", "3", str(out / "img" / f"{s['id']}.jpg")], check=True)

e = html.escape
strip = "".join(f'<a href="#{s["id"]}" class="w-{s["world"]}" style="flex:{s["dur"]} 1 0" title="{s["id"]} {tc(s["start"])}">{s["id"][1:]}</a>' for s in data["shots"])
rows = []
for ch in data["chapters"]:
    first, last = shots[ch["shots"][0]], shots[ch["shots"][-1]]
    rows.append(f'<h2 class="chap"><span>{e(ch["name"])}</span><small>{tc(first["start"])} to {tc(last["start"] + last["dur"])}</small></h2>')
    for sid in ch["shots"]:
        s = shots[sid]
        rows.append(f'''<article class="shot" id="{sid}">
<img src="img/{sid}.jpg" alt="Frame {sid}: {e(s['what'])}">
<div class="meta"><div class="head"><b>{sid[1:]}</b><span class="tc">{tc(s['start'])}</span><span class="dur">{s['dur']} s</span><span class="chip w-{s['world']}">{WORLD[s['world']]}</span></div>
<p class="what">{e(s['what'])}</p>
<dl><dt>Motion</dt><dd>{e(s['motion'])}</dd><dt>Sound</dt><dd>{e(s['sound'])}</dd></dl>
<blockquote><span>Voiceover, {s['words']} words</span>{e(s['vo'])}</blockquote></div></article>''')

tpl = (ROOT / "storyboard.tpl.html").read_text(encoding="utf8")
page = (tpl.replace("{{STRIP}}", strip).replace("{{ROWS}}", "\n".join(rows))
        .replace("{{RUNTIME}}", data["runtime"]).replace("{{SHOTS}}", str(len(data["shots"])))
        .replace("{{WORDS}}", str(words)).replace("{{BPM}}", str(data["bpm"])))
(out / "index.html").write_text(page, encoding="utf8")
print(f"ok: {len(data['shots'])} shots, {tc(total)}, {words} words")
