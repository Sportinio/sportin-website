#!/usr/bin/env python3
"""Build an audience page (gyms, followers, fans, employees, ...) on the homepage shell.

Kept from the live homepage, untouched: head and all CSS, header, background image (.wash), the facet field with
its pointer light and idle wave, the hero glass (h1, sub line, drawn button with its blue pool), the logo strip,
spBuild (the draw-in helper) and the footer. So every page shares the homepage's background, header, footer and
motion language.

Free per page: everything between the hero and the footer. The homepage's rows and audience cards are left out;
the page brings its own sections (proto/pages/<slug>/sections.html), with page CSS (page.css) and JS (page.js).
The facet field runs down to the bottom of the element marked data-field-end (default: the page's first section).

Spec: proto/pages/<slug>.json (template: proto/pages/_template.json), see the sportin-web-design skill.
Output: proto/pages/<slug>.html (noindex until launch). Run from the repo root:

    python3 proto/build-page.py gyms
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = ROOT / "index.html"
PAGES = ROOT / "proto" / "pages"
SITE = "https://www.sportin.io"

# page rules (sportin-web-design skill): short words, one picture per row
MAX_H1, MAX_DESC = 12, 20


def die(msg):
    sys.exit(f"build-page: {msg}")


def words(s):
    return len(re.sub(r"<[^>]+>", " ", s).split())


def must_sub(t, pattern, repl, what):
    new, n = re.subn(pattern, repl, t, count=1, flags=re.S)
    if n != 1:
        die(f"homepage slot not found: {what}")
    return new


def esc(s):
    return html.escape(s, quote=True)


def build(slug):
    spec_path = PAGES / f"{slug}.json"
    if not spec_path.exists():
        die(f"no spec {spec_path.relative_to(ROOT)}")
    p = json.loads(spec_path.read_text())
    own_hero = p.get("hero") == "own"
    need = ("title", "description", "path") + (() if own_hero else ("h1", "desc", "button"))
    for k in need:
        if k not in p:
            die(f"{slug}.json misses '{k}'")
    d = PAGES / slug
    sec_path = d / "sections.html"
    if not sec_path.exists():
        die(f"no sections file {sec_path.relative_to(ROOT)}")
    sections = sec_path.read_text().strip()
    problems = []
    if not own_hero:
        if words(p["h1"]) > MAX_H1: problems.append(f"h1 has {words(p['h1'])} words (max {MAX_H1})")
        if words(p["desc"]) > MAX_DESC: problems.append(f"desc has {words(p['desc'])} words (max {MAX_DESC})")
    elif "<h1" not in sections:
        problems.append('"hero": "own" but sections.html has no <h1>: the page\'s first section is its hero')
    for bad, why in [('class="wash', "the background is the shell's"), ('<header', "the header is the shell's"),
                     ('class="sfoot', "the footer is the shell's"), ('hero-squares', "the background image is the shell's"),
                     ('class="zf', "the facet field is the shell's")]:
        if bad in sections: problems.append(f"sections.html contains {bad!r}: {why}, do not copy it")
    if problems:
        die("page rules broken:\n  - " + "\n  - ".join(problems))
    if "data-field-end" not in sections:
        sections = sections.replace("<section", "<section data-field-end", 1)

    t = HOME.read_text()
    url = SITE + p["path"]
    t = t.replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"', 1)
    t = must_sub(t, r"<title>[^<]*</title>", f"<title>{esc(p['title'])}</title>", "title")
    t = must_sub(t, r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(p["description"])}">', "description")
    t = must_sub(t, r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', "canonical")
    t = must_sub(t, r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', "og:url")
    for k in ("og:title", "twitter:title"):
        attr = "property" if k.startswith("og") else "name"
        t = must_sub(t, rf'<meta {attr}="{k}" content="[^"]*">', f'<meta {attr}="{k}" content="{esc(p["title"])}">', k)
    for k in ("og:description", "twitter:description"):
        attr = "property" if k.startswith("og") else "name"
        t = must_sub(t, rf'<meta {attr}="{k}" content="[^"]*">', f'<meta {attr}="{k}" content="{esc(p["description"])}">', k)

    if own_hero:
        # the page designs its own hero (first block of sections.html); the homepage hero, its map and logo strip
        # scripts and its button build go. Background, field, header and footer stay.
        t = must_sub(t, r'<section class="hero" id="hero".*?</section>\n', "", "homepage hero")
        # the homepage explainer video (below the partner strip) belongs to the homepage hero area: drop it too
        t = re.sub(r'\n*<section class="xv" id="explainer".*?</section>\n', "\n", t, count=1, flags=re.S)
        t = re.sub(r"<script>\n/\* explainer video.*?</script>\n?", "", t, count=1, flags=re.S)
        for head, what in [(r"/\* runners on a real street map", "hero map"), (r"/\* hero button build", "hero button build")]:
            t = re.sub(r"<script>\n" + head + r".*?</script>\n?", "", t, count=1, flags=re.S)
    else:
        # hero words only; the glass, button build and blue pool stay
        t = must_sub(t, r'(<h1 id="h1">).*?(</h1>)', lambda m: m.group(1) + p["h1"] + m.group(2), "h1")
        t = must_sub(t, r'(<p class="desc">).*?(</p>)', lambda m: m.group(1) + p["desc"] + m.group(2), "hero sub line")
        b = esc(p["button"])
        t = must_sub(t, r'(<button class="btn pri cc" type="button" data-todo="start-page" aria-label=")[^"]*(">)[^<]*(<span class="cf">)',
                     lambda m: m.group(1) + b + ", free" + m.group(2) + b + m.group(3), "hero button")

    # spBuild (the draw-in helper the hero button and footer use) sits inside the audience section: keep it
    m = re.search(r"<script>\n/\* spBuild: .*?</script>\n", t, flags=re.S)
    if not m:
        die("homepage slot not found: spBuild script")
    sections += "\n" + m.group(0)
    # between the hero and the footer: the page's own sections instead of the homepage rows and audience cards
    t = must_sub(t, r'<section class="plays v vh gl" id="plays".*?</section>\n(?:\s*<section class="sec where" id="where".*?</section>\n)?',
                 lambda m: sections + "\n", "homepage rows and audience cards")
    # the facet field ends at the page's data-field-end element instead of the homepage rows
    t = must_sub(t, r"const pin=document\.querySelector\('\.plays'\)", "const pin=document.querySelector('[data-field-end]')", "facet field end")
    # homepage-only scripts (rows, plates, card videos, audience-card background)
    for head, what in [(r"\(\(\)=>\{\n/\* G, Season in Three Plays", "season loops"),
                       (r"/\* Row sliders \(version 4\)", "row sliders"),
                       (r"/\* H reveal, drawn by scroll", "row reveal"),
                       ]:
        t = must_sub(t, r"<script>\n" + head + r".*?</script>\n?", "", what + " script")

    css, js = d / "page.css", d / "page.js"
    if css.exists():
        # page CSS goes at the end of the last <style> block in <head>, whatever (a <link>, ...) follows it there
        page_css = css.read_text()
        t = must_sub(t, r"</style>(?=(?:(?!</style>).)*?</head>)", lambda m: page_css + m.group(0),
                     "last </style> in <head> (page.css)")
    if js.exists():
        t = must_sub(t, r"</body>\n</html>", lambda m: "<script>\n" + js.read_text() + "\n</script>\n</body>\n</html>", "body end")

    out_path = PAGES / f"{slug}.html"
    out_path.write_text(t)
    print(f"wrote {out_path.relative_to(ROOT)} ({len(t):,} chars)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        die("usage: python3 proto/build-page.py <slug>")
    build(sys.argv[1])
