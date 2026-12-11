#!/usr/bin/env python3
"""Build proto/followers.html, the Followers page prototype (NGOs and runner creators), from the live homepage
(index.html) and the Followers parts in proto/followers/.

Taken from index.html unchanged: the whole homepage CSS, the header, the hero wash, the header glass on scroll with its nav ink, the blue facet field with its
pointer response (its end is retargeted from .plays to [data-zf-end]), spBuild, the hero button build and the footer
with its scripts. The homepage boards, rows and audience cards are left out.
Followers parts: followers/body.html (sections), followers/followers.css, followers/followers.js.

Run from the repo root:  python3 proto/build-followers.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text()
L = src.split("\n")
F = ROOT / "proto" / "followers"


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
facet_end = find(r"^</script>", find(r"D, the field answers"))  # end of the pointer script
hdr_at = find(r"header: transparent at the top")
hdr_end = find(r"^/\* theme \*/", hdr_at) - 1
hb_at = find(r"hero button build") - 1
hb_end = find(r"^</script>", hb_at)

head = lines(1, style_end - 1)
head = re.sub(r'<link rel="canonical"[^>]*>\n?', "", head)
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', "", head, flags=re.S)
head = re.sub(r"<title>.*?</title>", "<title>SportIn · Challenges for NGOs and running communities · Draft</title>", head)
head = head.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
head = re.sub(r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*', r"\1SportIn · Challenges for NGOs and running communities", head)
head = re.sub(r'(<meta name="description" content=")[^"]*',
              r"\1Run challenges and competitions for your supporters or your running community. Free to create. Give your people a reason to show up.",
              head)

nav_old = '<a href="#plays">How it works</a><a href="#where">Who it\'s for</a>'
nav_new = '<a href="#how">How it works</a><a href="#ngo">For NGOs</a><a href="#creators">For runners</a>'
assert nav_old in src, "homepage nav changed"
facet = lines(facet_at, facet_end)
facet = facet.replace("const pin=document.querySelector('.plays')", "const pin=document.querySelector('[data-zf-end]')")
assert "[data-zf-end]" in facet, "facet field end selector changed in index.html"

foot = lines(footer_at, footer_end).replace('href="#', 'href="/#')

out = "\n".join([
    head,
    (F / "followers.css").read_text(),
    lines(style_end, main_at - 1).replace(nav_old, nav_new),
    '<button class="draft" type="button" aria-expanded="false" aria-controls="dnotes"><b>Draft copy</b> every line is for Adrian to edit</button>',
    lines(main_at, main_at + 1),  # <main> and the wash
    (F / "body.html").read_text(),
    "<script>",
    lines(sp_at, sp_end),
    "</script>",
    facet,
    "</main>",
    foot,
    "<script>",
    "{const root=document.documentElement,$=id=>document.getElementById(id);",
    lines(hdr_at, hdr_end),
    "}",
    (F / "followers.js").read_text(),
    "</script>",
    lines(hb_at, hb_end),
    "</body>",
    "</html>",
    "",
])
(ROOT / "proto" / "followers.html").write_text(out)
print("wrote proto/followers.html", len(out), "bytes")
