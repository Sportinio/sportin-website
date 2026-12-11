#!/usr/bin/env python3
"""Build proto/employees.html, the Employees page prototype (stage 2, desktop light first), from the live homepage
(index.html) and the Employees parts in proto/employees/.

Taken from index.html unchanged (Adrian: "We 100% use the same background image, flow, and animation as we have it on
the main page."): the whole homepage CSS, the header, the hero section with its wash, glass copy block, hero button and
tile-by-tile build, the face field (anchored to the first .plays section, which is this page's S2), spBuild, the H row
reveal drawn by scroll, the hero button build, and the footer with its scripts. Only words change in the hero: the
h1, the description and the four tiles that take the place of the partner logos.

New parts (v2, redesigned around the pinned year): employees/body.html (S2 to S4), employees/employees.css, employees/employees.js.
Plan and draft text: docs/requirements/employees-page.md (stage 1, approved by Adrian 2026-12-08).

Run from the repo root:  python3 proto/build-employees.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text()
L = src.split("\n")
E = ROOT / "proto" / "employees"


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
hero_at = find(r'^<section class="hero"')
hero_end = find(r"^</section>", hero_at)
footer_at = find(r"^<footer class=\"sfoot\">")
footer_end = find(r"^</footer>", footer_at)
sp_at = find(r"^window\.spBuild=function")
sp_end = find(r"^/\* the four audience cards", sp_at) - 1
facet_at = find(r"A, Facet Field") - 2
facet_end = find(r"^</script>", find(r"D, the field answers"))
hr_at = find(r"H reveal, drawn by scroll") - 1
hr_end = find(r"^</script>", hr_at)
hb_at = find(r"hero button build") - 1
hb_end = find(r"^</script>", hb_at)

head = lines(1, style_end - 1)
head = re.sub(r'<link rel="canonical"[^>]*>\n?', "", head)
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', "", head, flags=re.S)
head = re.sub(r"<title>.*?</title>", "<title>SportIn for employees · Wellbeing that runs all year · Draft</title>", head)
head = head.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
head = re.sub(r'(<meta name="description" content=")[^"]*',
              r"\1Draft: a free company community where teams move together all year, with challenges and "
              r"competitions you pay for only when you run them.", head)

nav_old = '<a href="#plays">How it works</a><a href="#where">Who it\'s for</a>'
nav_new = '<a href="#plays">Why it works</a><a href="#pricing">Pricing</a><a href="#end">Get started</a>'
assert nav_old in src, "homepage nav changed"

# hero: same section, new words
hero = lines(hero_at, hero_end)
h1_old = re.search(r'<h1 id="h1">.*?</h1>', hero).group(0)
hero = hero.replace(h1_old, '<h1 id="h1">Wellbeing that runs all year.</h1>')
desc_old = re.search(r'<p class="desc">.*?</p>', hero).group(0)
hero = hero.replace(desc_old, '<p class="desc">Your company community is free.<br class="dbr"> Teams move together all '
                              'year, with challenges and competitions in your colours. <span class="tbc">confirm<span class="sr">: company branding</span></span></p>')
# no glow on this page (brand rule; Adrian's decision 4 is open): drop the hero button halo
hero, n = re.subn(r'<span class="cgl"[^>]*>\s*</span>', '', hero)
assert n == 1, "hero halo markup changed"
pl_old = re.search(r'<p class="pl" id="pT">.*?</p>', hero).group(0)
hero = hero.replace(pl_old, '<p class="pl sr" id="pT">What a season gives your people</p>')
list_old = re.search(r'<ul class="plist" role="list">.*?</ul>', hero, flags=re.S).group(0)
words = ["Belonging", "Mood", "Focus", "All year"]
hero = hero.replace(list_old, '<ul class="plist ewords" role="list">' +
                    "".join(f'<li><span class="ew">{w}</span></li>' for w in words) + "</ul>")
hero = hero.replace('class="pstrip pv pv4"', 'class="pstrip pv pv4 epv"')

facet = lines(facet_at, facet_end)
assert "document.querySelector('.plays')" in facet, "facet field end selector changed in index.html"
# v2: the year section is a tall scroll track, so the field ends at its title, not at the bottom of the section
facet = facet.replace("document.querySelector('.plays')", "document.querySelector('[data-zf-end]')")

foot = lines(footer_at, footer_end)
foot = foot.replace("<p>Your fans, in motion.</p>", "<p>Your teams, in motion.</p>")
foot = foot.replace('<li><a href="#where">Heads of community</a></li>',
                    '<li><a href="#where">Heads of community</a></li>\n            <li><a href="/proto/employees.html" aria-current="page">Employees</a></li>')
assert "Your teams, in motion." in foot and "Employees</a>" in foot, "footer markup changed"

out = "\n".join([
    head,
    (E / "employees.css").read_text(),
    lines(style_end, main_at - 1).replace(nav_old, nav_new),
    '<p class="draft" role="note"><b>Draft</b> every line is for Adrian to edit</p>',
    lines(main_at, main_at + 1),  # <main> and the wash
    hero,
    (E / "body.html").read_text(),
    "<script>",
    lines(sp_at, sp_end),
    "</script>",
    facet,
    "</main>",
    foot,
    "<script>",
    (E / "employees.js").read_text(),
    "</script>",
    lines(hr_at, hr_end),
    lines(hb_at, hb_end),
    "</body>",
    "</html>",
    "",
])
(ROOT / "proto" / "employees.html").write_text(out)
print("wrote proto/employees.html", len(out), "bytes")
