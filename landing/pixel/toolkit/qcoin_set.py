"""A 20x20 pixel coin stamped with QDay's Q (a ring with a tail to the bottom right, after the QDay mark). It holds
the gold face, spins edge on, holds the QDay face (near black, white Q, as in QDay's own icon), and spins back.

python qcoin_set.py  ->  ../../public/brand/qcoin.png (horizontal strip, one frame per 70 ms; CSS steps through it)
"""
from pathlib import Path

from PIL import Image

S = 20
C = (S - 1) / 2
HOLD = 16                      # frames each face rests (16 x 70 ms = 1.1 s)
SPIN = (0.75, 0.45, 0.15)      # width of the face as it turns away
OUT = Path(__file__).resolve().parents[2] / "public" / "brand" / "qcoin.png"

GOLD = dict(face=(246, 199, 0), rim=(160, 118, 0), shine=(255, 232, 120), q=(122, 88, 0))
QDAY = dict(face=(18, 18, 18), rim=(70, 70, 70), shine=(58, 58, 58), q=(255, 255, 255))


def face(p):
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    px = img.load()
    for y in range(S):
        for x in range(S):
            d = ((x - C) ** 2 + (y - C) ** 2) ** 0.5
            if d > 9.4:
                continue
            col = p["rim"] if d > 8.0 else p["face"]
            if 6.6 < d <= 8.0 and x + y < S - 8:              # shine on the upper left of the face
                col = p["shine"]
            qd = ((x - 9.2) ** 2 + (y - 8.8) ** 2) ** 0.5     # the Q: a ring ...
            if 3.0 <= qd <= 4.9:
                col = p["q"]
            if 11 <= x <= 14 and 12 <= y <= 14 and abs((x - 11) - (y - 12)) <= 1:  # ... and its tail
                col = p["q"]
            px[x, y] = col
    return img


def squeeze(img, k, rim):
    """The face turned so only k of its width shows; an edge sliver when k is small."""
    w = max(2, round(S * k))
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    if k < 0.2:
        for y in range(1, S - 1):
            for x in range((S - w) // 2, (S + w) // 2):
                out.putpixel((x, y), rim)
        return out
    out.paste(img.resize((w, S), Image.NEAREST), ((S - w) // 2, 0))
    return out


def frames():
    g, q = face(GOLD), face(QDAY)
    out = [g] * HOLD
    out += [squeeze(g, k, GOLD["rim"]) for k in SPIN] + [squeeze(q, k, QDAY["rim"]) for k in reversed(SPIN)]
    out += [q] * HOLD
    out += [squeeze(q, k, QDAY["rim"]) for k in SPIN] + [squeeze(g, k, GOLD["rim"]) for k in reversed(SPIN)]
    return out


if __name__ == "__main__":
    fs = frames()
    assert len(fs) == 2 * HOLD + 4 * len(SPIN)
    strip = Image.new("RGBA", (S * len(fs), S), (0, 0, 0, 0))
    for i, f in enumerate(fs):
        strip.paste(f, (i * S, 0))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    strip.save(OUT, optimize=True)
    big = Image.new("RGBA", (S * 8 * 2 + 8, S * 8), (242, 243, 241, 255))  # both faces at 8x, for a look
    big.alpha_composite(face(GOLD).resize((S * 8, S * 8), Image.NEAREST), (0, 0))
    big.alpha_composite(face(QDAY).resize((S * 8, S * 8), Image.NEAREST), (S * 8 + 8, 0))
    (Path(__file__).resolve().parent.parent / "mine").mkdir(exist_ok=True)
    big.save(Path(__file__).resolve().parent.parent / "mine" / "qcoin.png")
    print(f"qcoin: {len(fs)} frames")
