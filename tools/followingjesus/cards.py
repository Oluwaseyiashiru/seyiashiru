"""The picture each Following Jesus page shows when its link is shared: its own scene, title and date line.
Usage: cards.py <the followingjesus folder>. Cards live in assets/img/followingjesus/, named by what is on them, so only new or changed ones are drawn.
shortcut: a card whose page has changed stays behind unused, clear the folder and run this again if it grows large."""
import hashlib, html, re, sys
from functools import cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LOOK = "1"  # raise this after changing how the cards look, so all of them are drawn again
W, H, EDGE = 1200, 630, 72
site = Path(sys.argv[1])
out = Path(__file__).parents[2] / "assets/img/followingjesus"
out.mkdir(parents=True, exist_ok=True)


@cache
def font(name, size):
    return ImageFont.truetype(site / "fonts" / f"{name}-normal.woff2", size)


@cache
def scene(name):
    im = Image.open(site / "places" / name).convert("RGB").resize((W, 750), Image.LANCZOS)
    im = im.crop((0, 72, W, 72 + H))
    shade = Image.new("L", (W, 1))
    shade.putdata([round(215 * max(0, 1 - x / (W * 0.85)) ** 0.7) for x in range(W)])
    im = Image.composite(Image.new("RGB", (W, H), "#060D20"), im, shade.resize((W, H)))
    logo = Image.open(site / "icon-192.png").convert("RGB").resize((72, 72), Image.LANCZOS)
    round_ = Image.new("L", (288, 288))
    ImageDraw.Draw(round_).ellipse((0, 0, 287, 287), fill=255)
    im.paste(logo, (EDGE, 52), round_.resize((72, 72), Image.LANCZOS))
    ImageDraw.Draw(im).text((EDGE + 92, 88), "Following Jesus", "#FFFFFF", font("libre-caslon-display-latin-400", 38), "lm")
    return im


def wrap(text, f, width):
    lines = [""]
    for word in text.split():
        longer = f"{lines[-1]} {word}".strip()
        if f.getlength(longer) <= width:
            lines[-1] = longer
        else:
            lines.append(word)
    return [line for line in lines if line]


def draw(place, title, line, to):
    for size in (104, 92, 80, 70, 60, 52):
        f = font("libre-caslon-display-latin-400", size)
        rows = wrap(title, f, 800)
        if len(rows) <= 3 and max(map(f.getlength, rows)) <= 800:
            break
    for width in range(790, 200, -10):  # narrower while the lines stay as many, so no word is left alone
        closer = wrap(title, f, width)
        if len(closer) > len(rows) or max(map(f.getlength, closer)) > width:
            break
        rows = closer
    im, small, step = scene(place).copy(), font("hanken-grotesk-latin-500", 31), round(size * 1.08)
    notes = wrap(line, small, 860)
    y = H - 74 - len(notes) * 42 - 26 - len(rows) * step
    words = [((EDGE, y + i * step), row, "#FFFFFF", f) for i, row in enumerate(rows)]
    words += [((EDGE, H - 74 - (len(notes) - i) * 42), row, "#E2B866", small) for i, row in enumerate(notes)]
    under = Image.new("L", (W, H))
    for at, text, _, ff in words:
        ImageDraw.Draw(under).text(at, text, 170, ff)
    im.paste("#060D20", mask=under.filter(ImageFilter.GaussianBlur(9)))
    for at, text, colour, ff in words:
        ImageDraw.Draw(im).text(at, text, colour, ff)
    im.save(to, quality=80, optimize=True, progressive=True)


def plain(found):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", found.group(1))).split()) if found else ""


for page in sorted(site.rglob("*.html")):
    name = page.relative_to(site).with_suffix("").as_posix()
    if name.startswith("books/"):
        continue  # the bookstore has its own
    text = page.read_text(encoding="utf-8")
    place = re.search(r'class="scene"><img src="[^"]*places/([^"]+)"', text)
    title = "Following Jesus" if name == "index" else plain(re.search(r"<h1[^>]*>(.*?)</h1>", text, re.S))
    line = plain(re.search(r'<p class="date"[^>]*>(.*?)</p>', text, re.S)) or "with Oluwaseyi Ashiru"
    place = place.group(1) if place else "04.webp"  # the first page opens on this one
    assert title, f"{page} has no title"
    mark = hashlib.sha1("|".join((LOOK, place, title, line)).encode()).hexdigest()[:8]
    card = out / f"{name.replace('/', '-')}-{mark}.jpg"
    if not card.exists():
        draw(place, title, line, card)
    url = f"https://oluwaseyiashiru.com/assets/img/followingjesus/{card.name}"
    tags = (f'<meta property="og:image" content="{url}">\n<meta property="og:image:width" content="{W}">\n<meta property="og:image:height" content="{H}">\n'
            f'<meta property="og:image:alt" content="{html.escape(title)}">\n<meta name="twitter:card" content="summary_large_image">')
    text, n = re.subn(r'<meta property="og:image" content="[^"]*">', lambda _: tags, text)
    assert n == 1, f"{page} has {n} link pictures"
    page.write_text(text, encoding="utf-8")
