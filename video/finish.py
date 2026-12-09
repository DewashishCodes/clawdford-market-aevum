# Finish the demo film: speed up S1, lay the ElevenLabs voiceover per shot, synthesize music and SFX,
# burn captions. Run from video/:  python finish.py
# Inputs: work/film.mp4 (render.mjs), voiceover.mp3, work/vo-words.json (transcribe-vo.py), shots.json.
# Outputs: work/film-final.mp4, work/captions.srt, work/mix.wav.
import difflib, json, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
S1_SPEED = 2.0  # the train arrival read as slow at 7 s
BEAT = 60 / 100
BAR = 4 * BEAT
rng = np.random.default_rng(7)

shots = json.load(open("shots.json"))["shots"]
words = json.load(open("work/vo-words.json"))
durs = [s["dur"] / S1_SPEED if s["id"] == "S1" else s["dur"] for s in shots]
starts = np.concatenate([[0], np.cumsum(durs)])
TOTAL = float(starts[-1])
N = int(TOTAL * SR) + SR
ST = {s["id"]: float(starts[i]) for i, s in enumerate(shots)}
END = {s["id"]: float(starts[i + 1]) for i, s in enumerate(shots)}

# ---------- voiceover: one clip per shot ----------
# first-word start of each shot's line in voiceover.mp3, read off the transcript; redo if the VO is regenerated
FIRSTS = [0.0, 2.3, 8.7, 19.3, 27.8, 39.9, 60.1, 65.6, 77.3, 86.5, 92.0, 101.8, 110.2, 119.4, 131.9, 140.9,
          152.1, 160.2, 175.9, 187.3, 194.2, 200.2, 207.2, 213.0, 217.7]
assert len(FIRSTS) == len(shots)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "voiceover.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
vo_src = np.frombuffer(raw, np.float32)
prev_end = lambda t: max([w[1] for w in words if w[0] < t - 0.05] or [0])
cuts = [0.0] + [(prev_end(f) + f) / 2 for f in FIRSTS[1:]] + [words[-1][1] + 0.3]
vo = np.zeros(N, np.float32)
placed = []  # (clip start in source, clip end in source, placement on timeline)
at = 0.0
for i, s in enumerate(shots):
    a, b = cuts[i], cuts[i + 1]
    place = max(starts[i] + 0.2, at + 0.15)
    clip = vo_src[int(a * SR):int(b * SR)].copy()
    fade = int(0.01 * SR)
    clip[:fade] *= np.linspace(0, 1, fade); clip[-fade:] *= np.linspace(1, 0, fade)
    vo[int(place * SR):int(place * SR) + len(clip)] += clip
    at = place + (b - a)
    placed.append((a, b, place))

# ---------- captions from the script text, timed by the transcript ----------
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

def chunks(text, limit=46):
    out, cur = [], []
    for w in text.split():
        if cur and len(" ".join(cur + [w])) > limit:
            out.append(cur); cur = []
        cur.append(w)
        if re.search(r"[.:;?!]$", w) and len(" ".join(cur)) > 12:
            out.append(cur); cur = []
    if cur: out.append(cur)
    # do not leave a one or two word orphan
    if len(out) > 1 and len(out[-1]) <= 2 and len(" ".join(out[-2] + out[-1])) <= limit + 8:
        last = out.pop(); out[-1] += last
    return out

cues = []
for (a, b, place), s in zip(placed, shots):
    sw = s["vo"].split()
    ww = [w for w in words if a <= w[0] < b]
    m = difflib.SequenceMatcher(None, [norm(w) for w in sw], [norm(w[2]) for w in ww], autojunk=False)
    known = {}
    for blk in m.get_matching_blocks():
        for k in range(blk.size): known[blk.a + k] = ww[blk.b + k][0]
    known.setdefault(0, ww[0][0]); known.setdefault(len(sw), ww[-1][1])
    ks = sorted(known)
    t_of = lambda i: float(np.interp(i, ks, [known[k] for k in ks]))
    idx = 0
    parts = chunks(s["vo"])
    for j, c in enumerate(parts):
        t0 = t_of(idx) - a + place
        idx += len(c)
        t1 = (t_of(idx) - a + place) if j < len(parts) - 1 else (ww[-1][1] - a + place + 0.4)
        cues.append((t0, t1 - 0.04, " ".join(c)))

def ts(t, sep): h, r = divmod(t, 3600); mi, se = divmod(r, 60); return f"{int(h):02d}:{int(mi):02d}:{se:06.3f}".replace(".", sep)
with open("work/captions.srt", "w", encoding="utf8") as f:
    for i, (t0, t1, txt) in enumerate(cues, 1): f.write(f"{i}\n{ts(t0, ',')} --> {ts(t1, ',')}\n{txt}\n\n")
with open("work/captions.ass", "w", encoding="utf8") as f:
    f.write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 0\n\n[V4+ Styles]\n"
            "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
            "Style: Cap,Segoe UI Semibold,44,&H00FFFFFF,&H00FFFFFF,&H3A14110F,&H3A14110F,0,0,0,0,100,100,0,0,3,14,0,2,200,200,46,1\n\n"
            "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
    ass_ts = lambda t: ts(t, ".")[1:-1]  # ASS wants H:MM:SS.cc
    for t0, t1, txt in cues: f.write(f"Dialogue: 0,{ass_ts(t0)},{ass_ts(t1)},Cap,,0,0,0,,{txt}\n")

# ---------- synthesis helpers ----------
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, att=0.003, dec=0.2): t = tt(d); return np.minimum(1, t / att) * np.exp(-t / dec)
def sweep(f0, f1, d, curve="exp"):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if curve == "exp" else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)
def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x

NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)  # midi to Hz
def bell(f, d=1.4): t = tt(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * dd)) for r, a, dd in ((1, 1, .5), (2.76, .4, .2), (5.4, .2, .08)))
def tick(f=2400, d=0.03): return np.sin(2 * np.pi * f * tt(d)) * env(d, .001, .008)
def flap(): return filt(noise(.025), "bandpass", [1500, 5000]) * env(.025, .001, .006)
def keyclick(): return filt(noise(.02), "bandpass", [2000, 7000]) * env(.02, .0005, .004) * rng.uniform(.5, 1)
def thunk(): x = sweep(130, 55, .25) * env(.25, .002, .07); x[:int(.08 * SR)] += .4 * filt(noise(.08), "lowpass", 900) * env(.08, .001, .02); return x
def pop(): return sweep(380, 900, .06) * env(.06, .002, .02)
def coin(): t = tt(.5); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((2637, .12), (3951, .08), (5274, .05))) * .4
def buzzer(): t = tt(.38); return np.sign(np.sin(2 * np.pi * 98 * t)) * .5 * np.minimum(1, t / .01) * np.minimum(1, (.38 - t) / .05)
def clack(): x = filt(noise(.05), "bandpass", [300, 2500]) * env(.05, .001, .012); return np.concatenate([x, np.zeros(int(.07 * SR)), x * .7])
def whoosh(d=.5): t = tt(d); return filt(noise(d), "bandpass", [400, 3000]) * np.sin(np.pi * t / d) ** 2
def hiss(d=1.6): return filt(noise(d), "highpass", 3000) * env(d, .05, .5)
def whirr(d=1.0): t = tt(d); return filt(noise(d), "bandpass", [200, 1800]) * (.6 + .4 * np.sin(2 * np.pi * 34 * t)) * np.sin(np.pi * t / d) ** .5
def beep(f): return np.sin(2 * np.pi * f * tt(.08)) * env(.08, .003, .05)
def buzz(d=.6): t = tt(d); return filt(np.sign(np.sin(2 * np.pi * 70 * t)), "lowpass", 600) * np.sin(np.pi * t / d)
def horn(d=1.6):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) / k for f in (NOTE(57), NOTE(61)) for k in range(1, 7))
    return filt(x, "lowpass", 1800) * np.minimum(1, t / .08) * np.exp(-np.maximum(0, t - .5) / .5)

def reed(f, d):  # harmonium voice: two slightly detuned reeds
    t = tt(d); x = sum(np.sin(2 * np.pi * f * det * k * t) / k ** 1.3 for det in (1, 1.0035) for k in range(1, 9))
    return x * (1 + .08 * np.sin(2 * np.pi * 5.2 * t)) * np.minimum(1, t / .12) * np.minimum(1, (d - t) / .25)
def marimba(f): t = tt(.6); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .3) + .35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .05)) * np.minimum(1, t / .002)
def dha(): return sweep(170, 92, .35) * env(.35, .002, .16) + .5 * np.sin(2 * np.pi * 640 * tt(.35)) * env(.35, .001, .07)
def ge(): return sweep(150, 85, .3) * env(.3, .002, .12)
def na(): t = tt(.2); return (np.sin(2 * np.pi * 660 * t) + .5 * np.sin(2 * np.pi * 1320 * t)) * env(.2, .001, .07)
def tin(): return np.sin(2 * np.pi * 980 * tt(.12)) * env(.12, .001, .035)
def kick(): return sweep(120, 42, .35) * env(.35, .002, .12)
def shaker(): return filt(noise(.05), "highpass", 5000) * env(.05, .004, .015)

CHORDS = {"D": [50, 57, 62, 66], "Bm": [47, 54, 59, 62], "G": [43, 55, 59, 62], "A": [45, 57, 61, 64]}
PROG = ["D", "Bm", "G", "A"]
_cache = {}
def chord(name, d):
    key = (name, round(d, 2))
    if key not in _cache: _cache[key] = sum(reed(NOTE(n), d) for n in CHORDS[name]) + .6 * reed(NOTE(CHORDS[name][0] - 12), d)
    return _cache[key]

# ---------- music ----------
mus = np.zeros(N); sfx = np.zeros(N)
O = ST["S2"]  # the beat grid starts on the S2 downbeat
grid = lambda t0, t1, step: [O + k * step for k in range(int(np.ceil((t0 - O) / step - 1e-6)), int(np.floor((t1 - O) / step - 1e-6)) + 1)]

def pad(t0, t1, g=.05, prog=PROG):
    for bt in grid(t0 - BAR + .001, t1, BAR):
        k = round((bt - O) / BAR); s0 = max(bt, t0); d = min(bt + BAR, t1) - s0
        if d > .2: add(mus, s0, chord(prog[k % len(prog)], d + .2), g)
def groove(t0, t1, g=.22):
    pat = [(dha, 1), (ge, .6), (na, .8), (tin, .6), (na, .7), (tin, .4), (dha, .9), (na, .7)]  # keherwa
    for et in grid(t0, t1, BEAT / 2):
        k = round((et - O) / (BEAT / 2)) % 8; fn, v = pat[k]; add(mus, et, fn(), g * v)
def marimbas(t0, t1, g=.09):
    for et in grid(t0, t1, BEAT / 2):
        k = round((et - O) / (BEAT / 2)); c = CHORDS[PROG[(k // 8) % 4]]
        add(mus, et, marimba(NOTE(c[[1, 2, 3, 2][k % 4]] + 12)), g)
def drone(t0, t1, g=.06, root=35):
    d = t1 - t0; x = reed(NOTE(root), d) + reed(NOTE(root + 7), d) + .6 * np.sin(2 * np.pi * NOTE(root) * tt(d))
    add(mus, t0, filt(x, "lowpass", 500) * np.minimum(1, tt(d) / 1.0) * np.minimum(1, (d - tt(d)) / .8), g)
def kicks(t0, t1, g=.35):
    for bt in grid(t0, t1, BEAT): add(mus, bt, kick(), g)

pad(ST["S2"], ST["S3"], .05, ["D", "D", "A", "A"])
for t in (6.1, 6.4, 6.55, 6.7): add(mus, ST["S2"] + t, dha(), .18)  # dholak pickup into S3
drone(ST["S3"], ST["S5"] + .5)
pad(ST["S5"], END["S19"]); groove(ST["S5"], END["S19"])
for sid in ("S6", "S7", "S14", "S15", "S16", "S17", "S24"): marimbas(ST[sid], END[sid])
for et in grid(ST["S18"], END["S19"], BEAT / 4):  # shaker, building through S19
    k = (et - ST["S18"]) / (END["S19"] - ST["S18"]); add(mus, et, shaker(), .05 + .12 * k)
add(mus, ST["S20"], chord("D", 9.6), .05); groove(ST["S20"], ST["S20"] + 4 * BEAT)  # resolve on the total
drone(ST["S21"], ST["S23"] + 5.2, .04, 38); kicks(ST["S21"], ST["S23"] + 5.2)
pad(ST["S23"] + 5.2, END["S25"]); groove(ST["S23"] + 5.2, END["S25"] - .6)
for k, n in enumerate([69, 66, 64, 62, 64, 66, 69]):  # harmonium theme on the end card
    add(mus, ST["S25"] + .2 + k * BEAT, reed(NOTE(n + 12), BEAT * (3 if k == 6 else 1.05)), .03)

# ---------- SFX (shot-relative times come from frames.html) ----------
def at_(sid, t, x, g): add(sfx, ST[sid] + t, x, g)
S1 = lambda t: t / S1_SPEED
amb = filt(noise(durs[0]), "lowpass", 700) * (.6 + .4 * np.sin(2 * np.pi * .7 * tt(durs[0])))
at_("S1", 0, amb * np.minimum(1, (durs[0] - tt(durs[0])) / .5), .05); at_("S1", 0, hiss(), .05)
for i in range(28): at_("S1", S1(1.9 + i * 2.1 / 28), flap(), .25)
at_("S1", S1(4.0), bell(NOTE(74)), .08); at_("S1", S1(4.0) + BEAT / 2, bell(NOTE(69)), .08)
at_("S1", S1(4.8), pop(), .1)
for t in (2.6, 3.2, 3.8): at_("S2", t, pop(), .12)
for t in (1.05, 1.55, 2.05): at_("S3", t, thunk(), .35)
for t in (4.4, 5.4, 6.4): at_("S4", t, thunk(), .2)
at_("S4", 6.6, sweep(620, 140, 1.6) * np.sin(np.pi * tt(1.6) / 1.6) ** .5, .07)
for _ in range(14): at_("S4", 8.2 + rng.uniform(0, .5), coin(), .07 * rng.uniform(.4, 1))
for t in (5.6, 6.3, 7, 8, 9.2, 9.9): at_("S5", t, tick(1800), .1)
at_("S5", 11.6, thunk(), .35)
for k in range(3): at_("S7", .4 + k * 2.3, clack()[: int(.05 * SR)], .25)
for i in range(12):
    for j in range(3): at_("S8", .5 + i * .22 + j * .06, keyclick(), .12)
at_("S8", 6.5, bell(NOTE(50), 2.0), .12)
for t in (1.85, 3.5, 9.25): at_("S9", t, tick(3200, .02), .2)
for i in range(5): at_("S9", 6.6 + i * .4, beep(NOTE(74 + 2 * i)), .08)
at_("S9", 9.3, bell(NOTE(81)), .06)
at_("S10", 1.6, whoosh(.9), .12)
for t in (1.95, 3.3, 4.9): at_("S11", t, tick(3200, .02), .2)
at_("S11", 4.3, pop(), .12); at_("S11", 6.6, coin(), .15)
at_("S12", .2, whirr(), .08); at_("S12", 3.75, tick(3200, .02), .2)
for i in range(12):
    for j in range(3): at_("S13", .5 + i * .62 + j * .07, keyclick(), .1)
for k in range(7): at_("S14", .9 + k * 1.75, tick(2000 + 150 * k), .12)
at_("S14", 13.2, bell(NOTE(74)), .07); at_("S14", 13.5, bell(NOTE(81)), .07)
for k in range(3): at_("S15", .8 + k * 1.2, tick(2200), .12)
at_("S15", 6.2, buzz(), .1)
for k in range(9): at_("S16", .9 + k * .95, beep(NOTE(64 + 2 * k)), .07)
at_("S16", 9.9, clack(), .3); at_("S16", 10.1, coin(), .15)
for k in range(11): at_("S18", .5 + k * 1.05, coin(), .06)
at_("S19", 8.4, thunk(), .3)
for k in range(7): at_("S20", 1.5 + k * .3, tick(2600), .06)
at_("S21", 3.4, buzzer(), .1)
at_("S22", 4.6, buzzer(), .1); at_("S22", 4.75, clack(), .3)
at_("S23", 1.15, tick(3200, .02), .2); at_("S23", 1.2, thunk(), .5); at_("S23", 1.2, thunk(), .3)
for k in range(3): at_("S23", 5.2 + k * .12, coin(), .1)
for k in range(4): at_("S24", .5 + k * .5, tick(2400), .12)
at_("S25", 1.2, pop(), .1); at_("S25", 3.2, horn(), .06)
for i in range(1, len(shots)):  # soft swish where the look changes
    if shots[i]["world"] != shots[i - 1]["world"]: add(sfx, starts[i] - .3, whoosh(.6), .05)

# ---------- mix: duck the music under the voice ----------
hop = int(.02 * SR); fr = np.sqrt(np.convolve(vo[: len(vo) // hop * hop].reshape(-1, hop).astype(float) ** 2 @ np.ones(hop) / hop, np.ones(5) / 5, "same"))
target = np.clip(fr / .04, 0, 1); duck = np.empty_like(target); g = 0.0
for i, x in enumerate(target): g = x if x > g else g + (x - g) * .06; duck[i] = g  # fast attack, ~0.35 s release
gain = 1 - .55 * np.repeat(duck, hop); gain = np.concatenate([gain, np.ones(N - len(gain))])
fade_in = np.clip((np.arange(N) / SR - ST["S2"]) / .3 + 1, 0, 1)
mix = vo + .5 * mus * gain * fade_in + sfx
mix *= np.clip((TOTAL - np.arange(N) / SR) / 1.5, 0, 1)  # fade out over the last 1.5 s
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.2) * .89
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "work/mix.wav"],
               input=mix[: int(TOTAL * SR)].astype(np.float32).tobytes(), check=True)

if "--audio" in sys.argv: sys.exit(0)  # captions and mix only, for checking
# ---------- picture: S1 sped up, captions burned in ----------
vf = (f"[0:v]split[x][y];[x]trim=end={shots[0]['dur']},setpts=(PTS-STARTPTS)/{S1_SPEED}[a];"
      f"[y]trim=start={shots[0]['dur']},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,fps=30,ass=work/captions.ass[v]")
subprocess.run(["ffmpeg", "-v", "error", "-stats", "-y", "-i", "work/film.mp4", "-i", "work/mix.wav", "-filter_complex", vf,
                "-map", "[v]", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-t", f"{TOTAL:.3f}", "-movflags", "+faststart", "work/film-final.mp4"], check=True)
print(f"done: work/film-final.mp4, {TOTAL:.1f} s, {len(cues)} captions")
