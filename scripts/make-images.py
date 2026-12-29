"""Builds the headshot and link-preview images in public/ from scripts/assets.

Usage: python scripts/make-images.py   (needs Pillow)
Run it again after changing the headshot or a headline in app/content/cv.ts.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FOREST, GREEN, LIME, WHITE = "#16302A", "#2F7A5B", "#C8E36B", "#FFFFFF"

# Link previews are bitmaps, so they use a system font instead of the site's web fonts.
BOLD = "C:/Windows/Fonts/arialbd.ttf"
REGULAR = "C:/Windows/Fonts/arial.ttf"


def square_headshot(size: int) -> Image.Image:
    source = Image.open(ROOT / "scripts/assets/tony-baker-headshot.png").convert("RGB")
    width, height = source.size
    top = int(height * 0.04)
    return source.crop((0, top, width, top + width)).resize((size, size), Image.LANCZOS)


def wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if draw.textlength(candidate, font=font) <= max_width:
            line = candidate
        else:
            lines.append(line)
            line = word
    return lines + [line]


def preview(filename: str, eyebrow: str, headline: str) -> None:
    scale = 2  # draw at double size, then shrink for smooth edges
    w, h = 1200 * scale, 630 * scale
    image = Image.new("RGB", (w, h), FOREST)
    draw = ImageDraw.Draw(image)

    band_left = w - 330 * scale
    draw.rectangle((band_left, 0, w, h), fill=GREEN)
    draw.ellipse((band_left - 60 * scale, 70 * scale, band_left + 60 * scale, 190 * scale), fill=LIME)

    photo_size = 330 * scale
    photo = square_headshot(photo_size)
    mask = Image.new("L", (photo_size, photo_size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, photo_size, photo_size), fill=255)
    px, py = band_left - photo_size // 2, 200 * scale
    ring = 10 * scale
    draw.ellipse((px - ring, py - ring, px + photo_size + ring, py + photo_size + ring), fill=FOREST)
    image.paste(photo, (px, py), mask)

    left = 80 * scale
    tile = 64 * scale
    draw.rounded_rectangle((left, 70 * scale, left + tile, 70 * scale + tile), radius=14 * scale, fill=LIME)
    mono = ImageFont.truetype(BOLD, 28 * scale)
    draw.text((left + tile / 2, 70 * scale + tile / 2), "TB", font=mono, fill=FOREST, anchor="mm")
    draw.text((left + tile + 18 * scale, 70 * scale + tile / 2), "Tony Baker",
              font=ImageFont.truetype(BOLD, 30 * scale), fill=WHITE, anchor="lm")

    draw.text((left, 230 * scale), eyebrow.upper(), font=ImageFont.truetype(BOLD, 20 * scale), fill=LIME)
    head_font = ImageFont.truetype(BOLD, 58 * scale)
    y = 275 * scale
    for line in wrap(draw, headline, head_font, band_left - photo_size // 2 - left - 40 * scale):
        draw.text((left, y), line, font=head_font, fill=WHITE)
        y += 68 * scale
    draw.text((left, 545 * scale), "tonybakercv.work", font=ImageFont.truetype(REGULAR, 24 * scale), fill=WHITE)

    image.resize((1200, 630), Image.LANCZOS).save(PUBLIC / filename, optimize=True)
    print(filename)


square_headshot(540).save(PUBLIC / "tony-baker.jpg", quality=84, optimize=True)
print("tony-baker.jpg")
square_headshot(540).save(PUBLIC / "tony-baker.webp", quality=82, method=6)
print("tony-baker.webp")
preview("og-home.png", "Auckland, New Zealand", "AI engineer and technology leader.")
preview("og-engineering.png", "AI Engineering profile", "AI engineer and software architect.")
preview("og-executive.png", "Executive profile", "Managing director and technology leader.")
