from pathlib import Path
from PIL import Image, ImageDraw

root = Path("tmp/pdfs")
for folder in ("plan", "menu", "recetas", "final-menu", "final-recipes", "final-guide"):
    paths = sorted((root / folder).glob("page-*.png"))
    thumbs = []
    for p in paths:
        im = Image.open(p).convert("RGB")
        im.thumbnail((310, 400))
        canvas = Image.new("RGB", (330, 435), "white")
        canvas.paste(im, ((330-im.width)//2, 25))
        ImageDraw.Draw(canvas).text((10, 6), p.stem, fill="black")
        thumbs.append(canvas)
    cols = 3
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols*330, rows*435), "#cfd6d3")
    for i, im in enumerate(thumbs):
        sheet.paste(im, ((i % cols)*330, (i // cols)*435))
    sheet.save(root / f"{folder}_contact.jpg", quality=88)
