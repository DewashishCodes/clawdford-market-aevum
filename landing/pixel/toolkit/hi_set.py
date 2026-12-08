"""Clawd hops up onto the station board from its bottom edge and waves. Plays once, then the wave loops.

python hi_set.py  ->  ../../public/story/hi.png (horizontal strip of 82x70 frames) and ../mine/hi.png (contact sheet)
"""
from PIL import Image, ImageDraw

from clawd_core import G, CORAL, BLACK, TRANS, OUT_DIR, draw_smile
from market_sets import PUBLIC, BOARD

FW, FH = 82, 70
OX = 2 * G + 2           # Clawd's head x; arms reach 2 blocks either side
REST = FH - 8 * G        # head y when standing on the bottom edge
JUMP = (FH + 4, 50, 26, 12, 8, 11, 17, REST)  # rises from below the edge, arcs, lands
WAVE_FRAMES = 8          # the tail of the strip that loops


def body(draw, oy, squash=0, wave=None):
    """Clawd at head y oy. squash shortens the legs by px on landing. wave 0/1 raises the right arm."""
    def blk(x, y, w, h):
        draw.rectangle([OX + x * G, oy + y * G, OX + (x + w) * G - 1, oy + (y + h) * G - 1], fill=CORAL)
    blk(0, 0, 8, 2)
    blk(-2, 2, 10, 2)                       # body and left arm
    if wave is None:
        blk(8, 2, 2, 2)                     # right arm out
    else:
        blk(8, 2, 1, 1)                     # shoulder
        if wave:
            blk(9, 0, 1, 3)                 # arm straight up
        else:
            blk(9, 1, 1, 2)                 # arm tipped out
            blk(10, 0, 1, 1)
    blk(0, 4, 8, 2)
    for col in (0, 2, 5, 7):
        draw.rectangle([OX + col * G, oy + 6 * G, OX + (col + 1) * G - 1, oy + 8 * G - 1 - squash], fill=CORAL)
    for ex in (OX + G, OX + 6 * G):
        draw.rectangle([ex + 1, oy + G + 1, ex + G, oy + 2 * G], fill=BLACK)


def frames():
    out = []

    def add(paint):
        img = Image.new("RGBA", (FW, FH), TRANS)
        paint(ImageDraw.Draw(img))
        out.append(img)

    for oy in JUMP:
        add(lambda d, oy=oy: body(d, oy))
    add(lambda d: body(d, REST, squash=3))
    add(lambda d: body(d, REST, squash=1))
    for n in (1, 2, 3):                     # first waves, a little faster
        add(lambda d, n=n: (body(d, REST, wave=n % 2), draw_smile(d, OX + 4 * G, REST + 2 * G + 1)))
    for i in range(WAVE_FRAMES):
        add(lambda d, i=i: (body(d, REST, wave=i % 2), draw_smile(d, OX + 4 * G, REST + 2 * G + 1)))
    return out


if __name__ == "__main__":
    fs = frames()
    assert all(f.size == (FW, FH) for f in fs)
    strip = Image.new("RGBA", (FW * len(fs), FH), TRANS)
    for i, f in enumerate(fs):
        strip.paste(f, (i * FW, 0))
    strip.save(PUBLIC / "hi.png", optimize=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    cols = 7                                # contact sheet at 2x on board yellow, every frame
    sheet = Image.new("RGBA", (cols * FW * 2, -(-len(fs) // cols) * FH * 2), BOARD + (255,))
    for i, f in enumerate(fs):
        sheet.alpha_composite(f.resize((FW * 2, FH * 2), Image.NEAREST), ((i % cols) * FW * 2, (i // cols) * FH * 2))
    sheet.save(OUT_DIR / "hi.png")
    print(f"hi: {len(fs)} frames")
