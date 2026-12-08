"""Clawd goes to market: the six scroll chapters of the landing page, in the MyClawd format (192x64, Clawd left,
panel right). Scroll scrubs each chapter, so these are frame strips, not loops.

python market_sets.py  ->  ../../public/story/<chapter>.png (horizontal sprite strip) and ../mine/<chapter>.png (contact sheet)
"""
from pathlib import Path

from PIL import Image

from clawd_core import *
from props import R, tick, cross, dot, mix, AMBER, DARK
from font3 import say

PUBLIC = Path(__file__).resolve().parents[2] / "public" / "story"
BOARD = (246, 199, 0)
BOARD_DK = (176, 140, 0)
STAMP = (214, 64, 56)
PANEL = (17, 17, 17)
X0, X1 = PX0, PX1          # panel x range
CX = (X0 + X1) // 2        # panel centre


def ticket(draw, x, y, punch=0.0):
    """The season pass: 28x16, a darker stub with three holes. punch 0..1 stamps a red X."""
    R(draw, x, y, 28, 16, BOARD)
    R(draw, x, y, 7, 16, BOARD_DK)
    for k in range(3):
        R(draw, x + 2, y + 2 + k * 5, 3, 2, PANEL)
    for k, w in enumerate((15, 11, 13)):
        R(draw, x + 10, y + 3 + k * 4, w, 1, PANEL)
    if punch > 0:
        cross(draw, x + 13, y + 3, STAMP, 2 if punch >= .5 else 1)


def coin(draw, x, y):
    R(draw, x, y + 1, 5, 3, AMBER)
    R(draw, x + 1, y, 3, 5, AMBER)
    R(draw, x + 1, y + 1, 3, 3, BOARD)


def awning(draw, x, w, col):
    for k in range(w // 4):
        R(draw, x + k * 4, 12, 4, 6, col if k % 2 == 0 else WHITE)
    R(draw, x, 11, w, 2, col)


def stall(draw, x, w, col, keeper=None):
    """A market stall in the panel: awning, posts, counter, and an optional keeper (a small coloured block)."""
    awning(draw, x, w, col)
    R(draw, x, 18, 2, 34, (120, 80, 50))
    R(draw, x + w - 2, 18, 2, 34, (120, 80, 50))
    if keeper:
        R(draw, x + w // 2 - 6, 30, 12, 10, keeper)
        R(draw, x + w // 2 - 4, 32, 2, 3, PANEL)
        R(draw, x + w // 2 + 2, 32, 2, 3, PANEL)
    R(draw, x, 40, w, 12, (182, 123, 78))
    R(draw, x, 39, w, 2, (140, 90, 60))


def frame(painter=None, look=(2, 1), blink=False, bob=0, dx=0, walk=None, lid=0.0, smile=False, sweat_f=None):
    img, draw = new_frame()
    draw_panel(draw, 0, fill=PANEL)
    if painter:
        painter(draw)
    clawd(draw, look=look, blink=blink, bob=bob, dx=dx, walk=walk, lid=lid)
    if smile:
        draw_smile(draw, OX + 4 * G + dx, OY + 2 * G + 1 + bob)
    if sweat_f is not None:
        R(draw, OX + 8 * G + 3 + dx, OY + 4 + bob + sweat_f % 6, 2, 1, (100, 160, 220))
        R(draw, OX + 8 * G + 2 + dx, OY + 5 + bob + sweat_f % 6, 4, 2, (100, 160, 220))
    return img


HOP = (0, -1, -2, -3, -2, -1, 0)


def ch_pass():
    """1. The owner hands Clawd a season pass: the caps light up one by one."""
    fr = []
    for i in range(6):   # empty board, Clawd waits
        fr.append(frame(look=(2, 1), blink=i == 4))
    for i in range(8):   # the pass slides in from the right
        x = round(X1 - (X1 - (CX - 14)) * ease((i + 1) / 8))
        fr.append(frame(lambda d, x=x: ticket(d, x, 10), look=(2, 0)))
    rows = (("PER CALL", X0 + 6, 32), ("DAILY", X0 + 6, 40), ("TOTAL", CX + 6, 32), ("VALID TILL", CX + 6, 40))

    def limits(d, k):
        ticket(d, CX - 14, 10)
        for label, x, y in rows[:k]:
            say(d, x, y, label, BOARD)
    for k in range(len(rows) + 1):   # the limits light up one by one
        for _ in range(2):
            fr.append(frame(lambda d, k=k: limits(d, k), look=(2, 2)))
    for b in HOP + HOP:   # Clawd hops with joy
        fr.append(frame(lambda d: limits(d, 4), look=(1, 0), bob=b, smile=True))
    return fr


def ch_train():
    """2. A local train rolls in to the yellow board; Clawd steps up, one key and nothing else."""
    def scene(d, tx, door=False):
        R(d, X0 + 10, 9, 68, 9, PANEL)
        R(d, X0 + 12, 10, 64, 7, BOARD)                         # the station board, blank yellow
        R(d, X0, 50, X1 - X0 + 1, 2, BOARD)                     # platform edge
        R(d, tx, 22, 80, 26, (78, 127, 168))                    # train car
        R(d, tx, 34, 80, 3, BOARD)
        for k in range(4):
            if k != 2:
                R(d, tx + 4 + k * 19, 25, 12, 7, (200, 230, 245))
        R(d, tx + 42, 24, 12, 24, (46, 53, 87) if door else (63, 110, 149))
        for k in range(3):
            R(d, tx + 8 + k * 30, 47, 6, 4, (58, 58, 68))
    fr = []
    for i in range(14):
        tx = round(X1 + 2 - (X1 + 2 - (X0 + 4)) * (1 - (1 - (i + 1) / 14) ** 3))
        fr.append(frame(lambda d, tx=tx: scene(d, tx), look=(2, 1), blink=i == 9))
    for i in range(4):
        fr.append(frame(lambda d: scene(d, X0 + 4, door=True), look=(2, 1)))
    for i in range(10):   # Clawd walks toward the open door
        fr.append(frame(lambda d: scene(d, X0 + 4, door=True), look=(2, 1), dx=round(i * 2.2), walk=i % 2))
    for b in HOP:
        fr.append(frame(lambda d: scene(d, X0 + 4, door=True), look=(2, -1), dx=22, bob=b, smile=True))
    return fr


def ch_market():
    """3. Three stalls, three ways to pay: one coin for one answer, a coin per drop, escrow until the stamp."""
    fr = []

    def three(d, hi=-1):
        stall(d, X0 + 3, 24, (58, 156, 152), (58, 156, 152))
        stall(d, X0 + 32, 24, (226, 122, 146), (123, 92, 168))
        stall(d, X0 + 61, 26, (110, 159, 88), (110, 159, 88))
        if hi >= 0:
            R(d, X0 + 3 + hi * 29, 53, 24, 2, BOARD)
    # exact: a coin flies to stall 1, a paper comes back
    for i in range(8):
        def p(d, i=i):
            three(d, 0)
            if i < 5:
                coin(d, round(80 + (X0 + 13 - 80) * i / 4), round(26 - 8 * (1 - ((i / 4) * 2 - 1) ** 2)))
            else:
                R(d, X0 + 10 + (i - 5) * 2, 24, 7, 9, WHITE)
                for k in range(3):
                    R(d, X0 + 11 + (i - 5) * 2, 26 + k * 2, 5, 1, PANEL)
        fr.append(frame(p, look=(2, 1), smile=i > 5))
    # stream: drops fall from stall 2's tap, a small coin hops over with each
    for i in range(12):
        def p(d, i=i):
            three(d, 1)
            R(d, X0 + 34, 22, 8, 2, (160, 168, 176))
            dy = (i % 4) * 5
            R(d, X0 + 37, 25 + dy, 2, 3, (142, 195, 230))
            if i % 4 >= 2:
                coin(d, X0 + 22 + (i % 4 - 2) * 8, 20 - (i % 4 - 2) * 3)
        fr.append(frame(p, look=(2, 1), smile=True, bob=-(i % 2)))
    # task: a box goes to stall 3, a tick, then the coin
    for i in range(12):
        def p(d, i=i):
            three(d, 2)
            bx = X0 + 66 if i >= 3 else round(80 + (X0 + 66 - 80) * i / 3)
            R(d, bx, 30, 10, 9, AMBER)
            R(d, bx + 4, 30, 2, 9, BOARD)
            if i >= 6:
                tick(d, bx + 1, 22, GREEN, 2)
            if i >= 9:
                coin(d, X0 + 70 + (i - 9) * 2, 16 - (i - 9) * 2)
        fr.append(frame(p, look=(2, 1), smile=i >= 6))
    return fr


def ch_shady():
    """4. A shady stall: the payee on its sign doesn't match the pass. Clawd walks away, nothing paid."""
    fr = []
    VIOLET = (123, 92, 168)

    def scene(d, cmp=0, bad=0):
        stall(d, X0 + 44, 40, (59, 47, 85), (141, 138, 158))
        dot(d, X0 + 64, 26, 3, (197, 155, 255))                # the glowing gem
        ticket(d, X0 + 6, 12)
        if cmp:
            R(d, X0 + 6, 32, 28, 9, PANEL)
            R(d, X0 + 9, 34, 5, 5, BOARD)                       # the pass's payee mark
            say(d, X0 + 16, 34, "=", WHITE) if False else R(d, X0 + 16, 36, 4, 1, WHITE)
            R(d, X0 + 22, 34, 5, 5, VIOLET)                    # the stall's payee mark
        if bad:
            cross(d, X0 + 14, 32, STAMP, 2)
    for i in range(6):
        fr.append(frame(lambda d: scene(d), look=(2, 1), smile=True, blink=i == 3))
    for i in range(6):
        fr.append(frame(lambda d: scene(d, cmp=1), look=(2, 2)))
    for i in range(6):
        fr.append(frame(lambda d: scene(d, cmp=1, bad=1), look=(0, 0), bob=-1 if i < 2 else 0, sweat_f=i))
    for i, lk in enumerate(((-2, 1), (2, 1), (-2, 1), (2, 1), (-2, 1), (0, 1))):   # head shake
        fr.append(frame(lambda d: scene(d, cmp=1, bad=1), look=lk, lid=.4))
    for i in range(6):
        fr.append(frame(lambda d: scene(d, cmp=1, bad=1), look=(-2, 1), lid=.4, dx=-i * 2, walk=i % 2))
    return fr


def ch_gate():
    """5. A fare above the cap: the gate stays shut, nothing is charged."""
    fr = []

    def scene(d, red=0, shake=0, inside=False):
        R(d, X0 + 56, 14, 28, 20, AMBER)                       # the big golden crate behind the gate
        R(d, X0 + 58, 16, 24, 2, BOARD)
        for k in range(3):
            R(d, X0 + 60 + k * 8, 10 - (k % 2) * 2, 2, 2, BOARD)
        for gx in (X0 + 28, X0 + 50):
            R(d, gx, 26, 5, 26, (154, 163, 173))
        R(d, X0 + 33 + shake, 36, 8, 4, STAMP if red else (200, 205, 211))
        R(d, X0 + 42 - shake, 36, 8, 4, STAMP if red else (200, 205, 211))
        dot(d, X0 + 52, 22, 2, STAMP if red else GREEN)
        if inside:
            R(d, X0 + 27, 18, 7, 3, BOARD)
        say(d, X0 + 4, 8, "0.20", WHITE)
        say(d, X0 + 4, 16, "CAP 0.10", BOARD)
    for i in range(6):
        fr.append(frame(lambda d: scene(d), look=(2, -1), smile=True))
    for i in range(6):
        fr.append(frame(lambda d: (scene(d, inside=True)), look=(2, 1), dx=i))
    for i in range(10):
        fr.append(frame(lambda d, i=i: scene(d, red=1, shake=(1 if i % 2 else -1) if i < 4 else 0), look=(0, 0), dx=5, bob=-1 if i < 2 else 0, sweat_f=i))
    for i in range(6):
        fr.append(frame(lambda d: scene(d, red=1), look=(2, 1), dx=5 - i, lid=.5))
    return fr


def ch_home():
    """6. Revoke: the pass is punched, the unused coins fly home, and the memo is delivered."""
    fr = []
    tx, ty = CX - 14, 12
    for i in range(6):
        fr.append(frame(lambda d: ticket(d, tx, ty), look=(2, 0), smile=True))
    for i in range(5):   # the punch comes down
        def p(d, i=i):
            ticket(d, tx, ty, punch=(i + 1) / 5 if i >= 3 else 0)
            y = round(-10 + 16 * min(1, (i + 1) / 3))
            R(d, tx + 12, y, 4, 8, (154, 163, 173))
            R(d, tx + 10, y - 8, 8, 8, (61, 79, 140))
        fr.append(frame(p, look=(2, -2), bob=-1 if i == 4 else 0))
    for i in range(10):   # coins fly back past Clawd, home
        def p(d, i=i):
            ticket(d, tx, ty, punch=1)
            say(d, X0 + 6, 36, "REVOKED", STAMP)
            for k in range(3):
                j = i - k * 2
                if 0 <= j < 6:
                    coin(d, round(tx + 10 - j * 26), round(30 - 10 * (1 - ((j / 5) * 2 - 1) ** 2)))
        fr.append(frame(p, look=(-2, 0), sweat_f=i if i < 4 else None))
    for i in range(14):   # the memo, with a tick: job done within budget
        def p(d, i=i):
            R(d, CX - 10, 9, 20, 26, WHITE)
            for k in range(5):
                R(d, CX - 7, 12 + k * 4, 14 - (k % 2) * 4, 1, PANEL)
            if i >= 4:
                tick(d, CX + 6, 30, GREEN, 2)
            if i >= 6:
                say(d, X0 + 8, 44, "0.3065 OF 1", BOARD)
        fr.append(frame(p, look=(2, 1), smile=True, bob=HOP[i % 7] if i >= 4 else 0))
    return fr


CHAPTERS = {"pass": ch_pass, "train": ch_train, "market": ch_market, "shady": ch_shady, "gate": ch_gate, "home": ch_home}

if __name__ == "__main__":
    PUBLIC.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, fn in CHAPTERS.items():
        frames = fn()
        strip = Image.new("RGBA", (W * len(frames), H), TRANS)
        for i, f in enumerate(frames):
            strip.paste(f, (i * W, 0))
        strip.save(PUBLIC / f"{name}.png", optimize=True)
        contact_sheet(frames, OUT_DIR / f"{name}.png", pick=12, cols=4)
        print(f"{name}: {len(frames)} frames")
