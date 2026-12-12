#!/usr/bin/env python3
"""Build proto/gyms.html, the gym page prototype, from the live homepage (index.html) and the gym parts in proto/gyms/.

Taken from index.html unchanged: the whole homepage CSS, the header, the hero wash, the blue facet field (its end is
retargeted from .plays to the gym page's closing panel), spBuild, the hero button build, the row reveal (H reveal), and the footer with its
scripts. The homepage board code is left out. Gym parts: gyms/body.html (sections), gyms/gyms.css, gyms/gyms.js.

Run from the repo root:  python3 proto/build-gyms.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text()
L = src.split("\n")
G = ROOT / "proto" / "gyms"


def lines(a, b):
    """1-indexed, inclusive"""
    return "\n".join(L[a - 1:b])


def find(pat, start=0):
    for i in range(start, len(L)):
        if re.search(pat, L[i]):
            return i + 1
    raise SystemExit(f"not found: {pat}")


style_end = find(r"^</style>")
main_at = find(r'^<main id="main"')
footer_at = find(r"^<footer class=\"sfoot\">")
footer_end = find(r"^</footer>", footer_at)
sp_at = find(r"^window\.spBuild=function")
sp_end = find(r"^/\* the four audience cards", sp_at) - 1
facet_at = find(r"A, Facet Field") - 2          # its <script> line
facet_end = find(r"^</script>", find(r"D, the field answers")) # end of the pointer script
hr_at = find(r"H reveal, drawn by scroll") - 1
hr_end = find(r"^</script>", hr_at)
hb_at = find(r"hero button build") - 1
hb_end = find(r"^</script>", hb_at)

head = lines(1, style_end - 1)
head = re.sub(r'<link rel="canonical"[^>]*>\n?', "", head)
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', "", head, flags=re.S)
head = re.sub(r"<title>.*?</title>", "<title>SportIn for gyms · Draft</title>", head)
head = head.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
head = re.sub(r'(<meta name="description" content=")[^"]*', r"\1Draft: how SportIn works for gyms.", head)

nav_old = '<a href="#plays">How it works</a><a href="#where">Who it\'s for</a>'
nav_new = '<a href="#funnel">Client funnel</a><a href="#how">How it works</a>'
facet = lines(facet_at, facet_end)
facet = facet.replace("const pin=document.querySelector('.plays')", "const pin=document.querySelector('[data-zf-end]')")
assert nav_old in src, "homepage nav changed"
assert "[data-zf-end]" in facet, "facet field end selector changed in index.html"

out = "\n".join([
    head,
    (G / "gyms.css").read_text(),
    lines(style_end, main_at - 1).replace(nav_old, nav_new),
    '<p class="draft" role="note"><b>Draft copy</b> every line is for Adrian to edit</p>',
    lines(main_at, main_at + 1),  # <main> and the wash
    (G / "body.html").read_text(),
    "<script>",
    lines(sp_at, sp_end),
    "</script>",
    facet,
    "</main>",
    lines(footer_at, footer_end),
    "<script>",
    (G / "gyms.js").read_text(),
    "</script>",
    lines(hr_at, hr_end),
    lines(hb_at, hb_end),
    "</body>",
    "</html>",
    "",
])
(ROOT / "proto" / "gyms.html").write_text(out)
print("wrote proto/gyms.html", len(out), "bytes")
