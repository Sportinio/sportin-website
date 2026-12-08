"""Make trimmed, small copies of the real colour partner logos from the website repo for the prototype.
Source: the repo's partners/ folder (the files the homepage used on 2026-12-08). Nothing is redrawn or recoloured:
raster files are cropped to their own pixels and scaled down; SVG files are copied as they are."""
import json, re, shutil, sys
from pathlib import Path
from PIL import Image

src = Path(__file__).resolve().parent.parent / "partners"  # the repo's partners/ folder
out = Path(sys.argv[1]) / "media" / "partners-colour"
out.mkdir(parents=True, exist_ok=True)
files = {"garmin": "garmin.png", "google": "google.webp", "pirelli": "pirelli.png", "bosch": "bosch.png",
         "decathlon": "decathlon.svg", "carrefour": "carrefour.svg", "emag": "emag.png"}
sizes = {}
for name, fn in files.items():
    f = src / fn
    if fn.endswith(".svg"):
        shutil.copyfile(f, out / (name + ".svg"))
        vb = re.search(r'viewBox="([\d.\s-]+)"', f.read_text()).group(1).split()
        sizes[name] = {"file": name + ".svg", "w": round(float(vb[2])), "h": round(float(vb[3]))}
        continue
    im = Image.open(f).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    im = im.crop(box)
    h = 144
    w = round(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS)
    im.save(out / (name + ".png"), optimize=True)
    sizes[name] = {"file": name + ".png", "w": w, "h": h}
(out / "sizes.json").write_text(json.dumps(sizes, indent=1))
for k, v in sizes.items():
    print(k, v, (out / v["file"]).stat().st_size)
