"""Build proto/home-picker.html: the live homepage with an audience picker in the hero.

Prototype for Adrian (2026-12-09). The main homepage routes each visitor to the homepage of their audience.
Changes against index.html, nothing else:
  1. Hero h1 and sub line speak to every audience (draft words).
  2. Picker "I run a..." inside the hero glass: six choices, each a link to that audience's page.
  3. Header nav shown, with a "Who it's for" menu listing the same six pages.
  4. The four "Where does your community play?" cards link to the audience pages, not to Calendly.
Run: python3 proto/build-home-picker.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text()

# Audience pages. Pages not built yet point at the closest page that exists today.
AUD = [
    ("club", "Club", "Fans who play between match days", "/clubs/"),
    ("company", "Company", "Teams that move together", "/proto/pages/employees.html"),
    ("gym", "Gym", "Members who stay longer", "/proto/pages/gyms.html"),
    ("runclub", "Run club", "Turn followers into income", "/proto/pages/followers.html"),
    ("ngo", "NGO", "Supporters active all year", "/proto/pages/followers.html"),
    ("brand", "Brand", "Sponsor a season", "/leagueofbrands/"),
]

ICON = {
    # 24px line icons, stroke drawn in CSS.
    "club": '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    "company": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>',
    "gym": '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
    "runclub": '<circle cx="14" cy="4.5" r="1.8"/><path d="m8 21 3-6 3 2v4M6 12l3-3 4 1 3 3 3 1M11 15l-1-5"/>',
    "ngo": '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    "brand": '<path d="M4 10v4h3l6 4V6L7 10H4Z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
}


def svg(k):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg>'


def must_replace(text, old, new, count=1):
    n = text.count(old)
    if n != count:
        raise SystemExit(f"expected {count} match(es), found {n}: {old[:80]!r}")
    return text.replace(old, new)


out = src

# 1. Hero words (drafts).
out = must_replace(
    out,
    '<h1 id="h1">Turn your community into revenue,<br class="h1br"> with gamification that gets people moving.</h1>',
    '<h1 id="h1">Get your people moving together, all year.</h1>',
)
out = must_replace(
    out,
    '<p class="desc">Invite your people.<br class="dbr"> Play all year with challenges, competitions and rewards.</p>',
    '<p class="desc">Seasons, challenges and rewards for clubs, companies, gyms and communities.</p>',
)

# 2. Picker inside the hero glass, between the sub line and the button.
chips = "".join(
    f'<li><a class="pk" href="{href}" data-aud="{k}"><span class="pki">{svg(k)}</span>'
    f'<span class="pkt">{label}</span><span class="pkd">{line}</span></a></li>'
    for k, label, line, href in AUD
)
picker = (
    '<div class="pick" role="group" aria-labelledby="pickL">'
    '<p class="pickl" id="pickL">I run a&hellip;</p>'
    f'<ul class="pickc" role="list">{chips}</ul></div>\n      '
)
out = must_replace(out, '<div class="act"><button class="btn pri cc"', picker + '<div class="act"><button class="btn pri cc"')

# 3. Header nav with a "Who it's for" menu.
menu = "".join(
    f'<a href="{href}" role="menuitem"><span class="nmi">{svg(k)}</span><span><b>{label}</b><i>{line}</i></span></a>'
    for k, label, line, href in AUD
)
out = must_replace(
    out,
    '<nav class="nav" id="nav" aria-label="Main"><a href="#plays">How it works</a><a href="#where">Who it\'s for</a>',
    '<nav class="nav" id="nav" aria-label="Main">'
    '<div class="nwho"><button class="nwb" type="button" aria-haspopup="true" aria-expanded="false">Who it\'s for'
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg></button>'
    f'<div class="nmenu" role="menu">{menu}</div></div>'
    '<a href="#plays">How it works</a><a href="#pricing" data-ph>Pricing</a>',
)

# 4. Audience cards go to the audience pages.
cards = {
    "communities": ("/proto/pages/followers.html", "Followers, for NGOs and runners"),
    "clients": ("/proto/pages/gyms.html", "Clients, for brands, gyms and shops"),
    "fans": ("/clubs/", "Fans, for sports clubs"),
    "employees": ("/proto/pages/employees.html", "Employees, for companies and HR"),
}
for key, (href, name) in cards.items():
    out = must_replace(
        out,
        f'href="https://calendly.com/sportin?utm_source=hero-site&amp;utm_content={key}" target="_blank" rel="noopener" '
        f'aria-label="{name}: details, opens the booking page in a new tab"',
        f'href="{href}" aria-label="{name}: see the page"',
    )

css = """
<style id="picker-proto">
/* Hero picker (prototype 2026-12-09) */
.pick{margin-top:28px;width:100%;display:flex;flex-direction:column;align-items:center}
.pickl{margin:0 0 12px;font:600 13px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)}
.pickc>li{display:flex}
.pickc{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;width:100%}
.pk{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px 14px;border-radius:14px;
  background:rgba(255,255,255,.78);border:1px solid var(--line);color:var(--ink);text-decoration:none;
  transition:transform .3s var(--E),border-color .2s var(--S),box-shadow .3s var(--E),background-color .2s var(--S)}
.pki{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:rgba(7,81,251,.08);color:var(--blue);
  transition:background-color .2s var(--S),color .2s var(--S)}
.pki svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pkt{font:600 16px/1.1 var(--body);letter-spacing:-.01em}
.pkd{font:400 12.5px/1.3 var(--body);color:var(--ink3);text-wrap:balance;min-height:2.6em}
.pk:hover,.pk:focus-visible{transform:translateY(-3px);border-color:rgba(7,81,251,.45);background:#fff;
  box-shadow:0 10px 24px -12px rgba(7,81,251,.35)}
.pk:hover .pki,.pk:focus-visible .pki{background:var(--blue);color:#fff}
.pk:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.copy{max-width:920px}
.copy>.pick{transition-delay:105ms}
.pre .copy>.pick{opacity:0;transform:translateY(14px)}
@media(max-width:899px){.pickc{grid-template-columns:repeat(3,1fr)}}
@media(prefers-reduced-motion:reduce){.pk{transition:none}.pk:hover{transform:none}}

/* Header nav with Who it's for menu (prototype) */
@media(min-width:1100px){.nav{display:flex!important}}
.nwho{position:relative;height:100%;display:flex;align-items:center}
.nwb{height:100%;padding:0 13px;display:inline-flex;align-items:center;gap:6px;background:none;border:0;cursor:pointer;
  font:600 15px/1 var(--body);letter-spacing:-.005em;color:var(--navc)}
.nwb svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;transition:transform .25s var(--E)}
.nwho:hover .nwb,.nwho:focus-within .nwb{color:var(--ink)}
.nwho:hover .nwb svg,.nwho:focus-within .nwb svg{transform:rotate(180deg)}
.nmenu{position:absolute;top:calc(100% - 6px);left:50%;width:520px;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:10px;
  border-radius:16px;background:#fff;border:1px solid var(--line);box-shadow:0 24px 48px -20px rgba(10,16,32,.28);
  opacity:0;visibility:hidden;transform:translate(-50%,6px);transition:opacity .2s var(--S),transform .25s var(--E),visibility 0s .25s}
.nwho:hover .nmenu,.nwho:focus-within .nmenu{opacity:1;visibility:visible;transform:translate(-50%,0);transition-delay:0s}
.nmenu a{height:auto!important;padding:10px 12px!important;display:flex!important;align-items:center;gap:12px;border-radius:10px;color:var(--ink)!important}
.nmenu a:hover,.nmenu a:focus-visible{background:rgba(7,81,251,.06)}
.nmi{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(7,81,251,.08);color:var(--blue)}
.nmi svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nmenu b{display:block;font:600 15px/1.2 var(--body)}
.nmenu i{display:block;font:400 13px/1.3 var(--body);font-style:normal;color:var(--ink3)}
</style>
<script>
document.addEventListener('DOMContentLoaded',function(){
  var w=document.querySelector('.nwho'),b=w&&w.querySelector('.nwb');if(!b)return;
  function set(){b.setAttribute('aria-expanded',w.matches(':hover,:focus-within')?'true':'false')}
  w.addEventListener('mouseenter',set);w.addEventListener('mouseleave',set);w.addEventListener('focusin',set);w.addEventListener('focusout',function(){setTimeout(set)});
});
</script>
"""
out = must_replace(out, "</head>", css + "</head>")
out = must_replace(out, "<title>", "<title>Prototype · Hero picker · ")

dest = ROOT / "proto" / "home-picker.html"
dest.write_text(out)
print(f"wrote {dest.relative_to(ROOT)} ({len(out)} bytes)")
