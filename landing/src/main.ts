import "./styles.css";
import { ICONS, LOGO_HEX } from "./icons";
import { chapterAt } from "./story";
import { route, smoothPath, type Band } from "./trail";
import { LEDGER } from "./ledger";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FRAME_W = 192;
const FRAME_H = 64;
const CHAPTERS = ["pass", "train", "market", "shady", "gate", "home"] as const;
const LABELS = ["The pass", "The station", "The market", "The shady stall", "The fare gate", "Home"];

// Icons: <span data-icon="name"> (Phosphor) or data-icon="logo-name" (Simple Icons); data-size sets the Tailwind size.
for (const el of document.querySelectorAll<HTMLElement>("[data-icon]")) {
  el.innerHTML = ICONS[el.dataset.icon ?? ""] ?? "";
  const svg = el.querySelector("svg");
  svg?.setAttribute("class", el.dataset.size ?? "size-5");
  const hex = LOGO_HEX[el.dataset.icon ?? ""];
  svg?.setAttribute("fill", hex ? `#${hex}` : "currentColor"); // logos in their brand colour, glyphs in ink
  svg?.setAttribute("aria-hidden", "true");
}

// Arrival: the train pulls in once. When the doors are open the board lights up, the nav slides in and Clawd
// hops onto the board to say hi; then the page nudges down to the hero. Reduced motion shows the end state at once.
const arrival = document.getElementById("arrival") as HTMLVideoElement | null;
const boardText = document.querySelector<HTMLElement>(".board-text");
const nav = document.getElementById("site-nav");
const hiCanvas = document.getElementById("board-clawd") as HTMLCanvasElement | null;
const DOORS_OPEN = 2.0; // seconds into arrival.mp4: doors open; the board is still growing, .board-text grows with it
const HI_W = 82, HI_H = 70, HI_LOOP = 8; // pixel/toolkit/hi_set.py: frame size, waving tail that loops

let touched = false; // the visitor scrolled or pressed a key: never move the page under them
for (const ev of ["wheel", "touchstart", "keydown"]) addEventListener(ev, () => (touched = true), { passive: true });

const hiImg = new Image();
hiImg.src = new URL("story/hi.png", document.baseURI).href;
let hiTimer = 0;

function sayHi(done: () => void) {
  clearTimeout(hiTimer);
  const ctx = hiCanvas?.getContext("2d");
  if (!ctx) return done();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, HI_W, HI_H);
  hiImg.decode().then(() => {
    const n = Math.max(1, Math.round(hiImg.naturalWidth / HI_W));
    const draw = (i: number) => { ctx.clearRect(0, 0, HI_W, HI_H); ctx.drawImage(hiImg, i * HI_W, 0, HI_W, HI_H, 0, 0, HI_W, HI_H); };
    if (reduced) return draw(n - 1);
    let i = 0;
    const tick = () => {
      draw(i < n ? i : n - HI_LOOP + ((i - n) % HI_LOOP));
      if (i === n + 6) done(); // intro played and a few waves in
      i++;
      hiTimer = window.setTimeout(tick, i < n - HI_LOOP ? 90 : 220);
    };
    tick();
  }, done);
}

let replay = () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
if (arrival && boardText) {
  let lit = false;
  const light = () => {
    if (lit) return;
    lit = true;
    boardText.classList.add("on");
    nav?.classList.remove("wait");
    sayHi(() => { if (!reduced && !touched && scrollY < 8) scrollTo({ top: innerHeight * 0.4, behavior: "smooth" }); });
  };
  const start = () => {
    lit = false;
    touched = false;
    boardText.classList.remove("on");
    nav?.classList.add("wait");
    clearTimeout(hiTimer);
    hiCanvas?.getContext("2d")?.clearRect(0, 0, HI_W, HI_H);
    arrival.currentTime = 0;
    arrival.play().catch(light); // autoplay blocked: the poster is the last frame, so light it at once
  };
  if (reduced) light();
  else {
    history.scrollRestoration = "manual"; // the arrival is the opening scene: always start at the top
    scrollTo(0, 0);
    addEventListener("scroll", () => { if (scrollY > innerHeight * 0.3) nav?.classList.remove("wait"); }, { passive: true });
    arrival.addEventListener("timeupdate", () => { if (arrival.currentTime > DOORS_OPEN) light(); });
    arrival.addEventListener("ended", light);
    arrival.play().catch(light);
    // The stop at the end of the scribble: ride back to the top, then the train pulls in again.
    replay = () => {
      scrollTo({ top: 0, behavior: "smooth" });
      const t0 = performance.now();
      const wait = () => (scrollY < 2 || performance.now() - t0 > 4000 ? start() : requestAnimationFrame(wait));
      requestAnimationFrame(wait);
    };
  }
}
document.getElementById("replay")?.addEventListener("click", () => replay());

// Nav wordmark: alternate between English and Marathi.
const wordmark = document.querySelector<HTMLElement>(".wordmark");
if (wordmark && !reduced) setInterval(() => wordmark.classList.toggle("alt"), 3200);

// Receipt trail: a dotted perforation routed from the sections' real boxes, and the agent's real ledger written in
// the gaps between sections, two rows per gap (one above the line, one below), always reading left to right. Each row
// fades in once it is 75% down the viewport. The end stop rides back to the top.
const main = document.getElementById("main");
const trailSvg = document.getElementById("trail") as SVGSVGElement | null;
const trail = document.getElementById("trail-path") as SVGPathElement | null;
const stop = document.getElementById("replay");
if (main && trailSvg && trail) {
  const NS = "http://www.w3.org/2000/svg";
  const BOX = ".max-w-6xl, .max-w-3xl";
  let entries: { el: SVGTextElement; y: number }[] = [];
  let gapPaths: SVGPathElement[] = [];
  const tspan = (cls: string, text: string) => {
    const t = document.createElementNS(NS, "tspan");
    if (cls) t.setAttribute("class", cls);
    t.textContent = text;
    return t;
  };
  const build = () => {
    const w = main.clientWidth, h = main.offsetHeight, top0 = main.getBoundingClientRect().top;
    const sections = [...main.querySelectorAll<HTMLElement>(":scope > section:not(#top)")];
    const bands: Band[] = sections.map((s) => {
      const r = s.getBoundingClientRect();
      const box = (s.matches(BOX) ? s : s.querySelector<HTMLElement>(BOX))?.getBoundingClientRect();
      const left = box ? box.left + 24 : (w - Math.min(w, 1152)) / 2 + 24;
      return { top: r.top - top0, bottom: r.bottom - top0, left, right: box ? box.right - 24 : w - left };
    });
    const dark = sections.map((s) => getComputedStyle(s).backgroundColor === "rgb(17, 17, 17)");
    const { pts, gaps } = route(bands, w);
    trailSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    trail.setAttribute("d", smoothPath(pts));
    for (const e of entries) e.el.remove();
    for (const g of gapPaths) g.remove();
    gapPaths = gaps.map((g, k) => {
      const p = document.createElementNS(NS, "path");
      p.id = `trail-gap-${k}`;
      p.setAttribute("d", smoothPath(g));
      p.setAttribute("fill", "none");
      trailSvg.append(p);
      return p;
    });
    // two rows a gap; the last row (the total) gets the last gap to itself
    entries = LEDGER.map((e, i) => {
      const last = i === LEDGER.length - 1;
      const gap = last ? gaps.length - 1 : Math.min(gaps.length - 2, Math.floor(i / 2));
      const below = !last && i % 2 === 1;
      const el = document.createElementNS(NS, "text");
      el.setAttribute("class", `entry${e.kind === "Refused" ? " refused" : ""}${last ? " total" : ""}`);
      el.setAttribute("dy", below ? "16" : "-7");
      el.setAttribute("text-anchor", "middle");
      const tp = document.createElementNS(NS, "textPath");
      tp.setAttribute("href", `#trail-gap-${gap}`);
      tp.setAttribute("startOffset", "50%");
      tp.append(tspan("e-kind", e.kind));
      if (e.amount) tp.append(tspan("e-amt", ` ${e.amount}`));
      tp.append(tspan("", ` ${e.text}`));
      if (e.total) tp.append(tspan("e-total", `  = ${e.total}`));
      if (e.tx) tp.append(tspan("e-tx", `  ${e.tx}`));
      el.append(tp);
      trailSvg.append(el);
      const y = gaps[gap]?.[2]?.[1] ?? 0; // the crossing's middle point
      const band = below ? gap + 1 : gap; // the row above sits in the upper section, the row below in the lower
      el.classList.toggle("dark", dark[band] ?? false);
      return { el, y };
    });
    const end = pts.at(-1);
    if (stop && end) { stop.style.left = `${end[0]}px`; stop.style.top = `${end[1]}px`; }
    draw();
  };
  const draw = () => {
    const target = reduced ? Infinity : scrollY + innerHeight * 0.75 - (main.getBoundingClientRect().top + scrollY);
    for (const e of entries) e.el.classList.toggle("on", e.y <= target);
    const end = parseFloat(stop?.style.top ?? "") || Infinity;
    stop?.classList.toggle("on", end <= target);
  };
  const later = (fn: () => void) => {
    let queued = false;
    return () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; fn(); }); } };
  };
  new ResizeObserver(later(build)).observe(main);
  document.fonts.ready.then(later(build)); // entry widths are measured in the mono font
  addEventListener("scroll", later(draw), { passive: true });
}

// Sprite strips: one horizontal PNG per chapter, frames are 192x64.
function load(name: string): Promise<HTMLImageElement> {
  return new Promise((ok, bad) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => bad(new Error(`story/${name}.png failed to load`));
    img.src = new URL(`story/${name}.png`, document.baseURI).href;
  });
}
const frames = (img: HTMLImageElement) => Math.max(1, Math.round(img.naturalWidth / FRAME_W));
function paint(ctx: CanvasRenderingContext2D, img: HTMLImageElement, i: number) {
  ctx.clearRect(0, 0, FRAME_W, FRAME_H);
  ctx.drawImage(img, i * FRAME_W, 0, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
}
const ctxOf = (id: string) => {
  const c = document.getElementById(id) as HTMLCanvasElement | null;
  const ctx = c?.getContext("2d");
  if (ctx) ctx.imageSmoothingEnabled = false;
  return ctx ?? null;
};

const strips = Promise.all(CHAPTERS.map(load));

// Hero: the end of chapter 1 (the pass with its limits, Clawd hopping) on a loop, 100 ms a frame like the toolkit.
const hero = ctxOf("hero-board");
strips.then(([pass]) => {
  if (!hero || !pass) return;
  const n = frames(pass), from = Math.max(0, n - 14);
  if (reduced) return paint(hero, pass, n - 1);
  let i = from;
  paint(hero, pass, i);
  setInterval(() => { i = i + 1 >= n ? from : i + 1; paint(hero, pass, i); }, 100);
}).catch(console.error);

// The scroll story: scroll position picks the chapter and the frame inside it.
const story = document.getElementById("story");
const board = ctxOf("story-board");
const copies = [...document.querySelectorAll<HTMLElement>(".chapter-copy")];
const stops = [...document.querySelectorAll<HTMLElement>(".stop")];
const label = document.getElementById("story-label");
strips.then((imgs) => {
  if (!story || !board) return;
  let shown = -1, queued = false;
  const update = () => {
    queued = false;
    const r = story.getBoundingClientRect();
    const p = (-r.top) / Math.max(1, r.height - innerHeight);
    const { chapter, local } = chapterAt(p, CHAPTERS.length);
    const img = imgs[chapter];
    if (!img) return;
    const n = frames(img);
    // reduced motion: hold each chapter's last frame instead of scrubbing
    paint(board, img, reduced ? n - 1 : Math.min(n - 1, Math.floor(local * n)));
    if (chapter !== shown) {
      shown = chapter;
      copies.forEach((c, i) => c.classList.toggle("out", i !== chapter));
      stops.forEach((s, i) => s.classList.toggle("on", i <= chapter));
      if (label) label.textContent = `Stop ${chapter + 1} of ${CHAPTERS.length} · ${LABELS[chapter]}`;
    }
  };
  // one update per animation frame at most (B7: never unthrottled scroll work)
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
}).catch(console.error);

// Scroll reveals: rise and fade in once (B7).
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}, { rootMargin: "0px 0px -10% 0px" });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Tagline: split into words; each lights up as it crosses a line 60% down the viewport (B11).
const tagline = document.querySelector<HTMLElement>(".tagline");
if (tagline) {
  const words = (tagline.textContent ?? "").trim().split(/\s+/);
  tagline.setAttribute("aria-label", words.join(" "));
  tagline.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
  const spans = [...tagline.querySelectorAll<HTMLElement>(".w")];
  if (reduced) spans.forEach((s) => s.classList.add("on"));
  else {
    let queued = false;
    const light = () => {
      queued = false;
      const line = innerHeight * 0.6;
      const r = tagline.getBoundingClientRect();
      const k = (line - r.top) / Math.max(1, r.height);   // 0 when the block's top hits the line, 1 when its bottom does
      const lit = Math.floor(k * spans.length * 1.2);
      spans.forEach((s, i) => s.classList.toggle("on", i < lit));
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(light); } }, { passive: true });
    light();
  }
}

// Mobile menu: full height panel, links step in 60 ms apart, capped at 400 ms (B7).
const burger = document.querySelector<HTMLButtonElement>(".burger");
const menu = document.getElementById("menu");
const links = menu ? [...menu.querySelectorAll<HTMLElement>("a")] : [];
links.forEach((a, i) => { a.style.transitionDelay = `${Math.min(i * 60, 400)}ms`; });
const setMenu = (open: boolean) => {
  burger?.setAttribute("aria-expanded", String(open));
  burger?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menu?.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
};
burger?.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Current section in the nav (B9).
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-nav]")];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href") ?? "")).filter((s): s is Element => !!s);
const navIo = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    navLinks.forEach((a) => {
      const on = a.getAttribute("href") === `#${e.target.id}`;
      a.classList.toggle("underline", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => navIo.observe(s));

// Copy buttons, with a calm, specific status line (B8, B9).
const status = document.getElementById("copy-status");
for (const b of document.querySelectorAll<HTMLButtonElement>(".copy")) {
  b.addEventListener("click", async () => {
    const text = b.dataset.copy ?? "";
    try {
      await navigator.clipboard.writeText(text);
      b.textContent = "Copied";
      if (status) status.textContent = `Copied: ${text}`;
    } catch {
      if (status) status.textContent = "Copy failed. Select the command and copy it by hand.";
    }
    setTimeout(() => { b.textContent = "Copy"; }, 1600);
  });
}

// Demo video: swap the poster link for the YouTube player on click, so nothing loads from YouTube before that
const demo = document.getElementById("demo-player");
demo?.addEventListener("click", (e) => {
  e.preventDefault();
  const frame = document.createElement("iframe");
  frame.src = `https://www.youtube-nocookie.com/embed/${demo.dataset.yt}?autoplay=1&rel=0`;
  frame.title = "Clawdford Market demo video";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.className = "aspect-video w-full block";
  demo.replaceWith(frame);
});
