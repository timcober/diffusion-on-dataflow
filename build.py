"""Build the portable Pages bundle using only reviewed public files."""
import argparse
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from string import Template
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
TITLE = "Diffusion on Dataflow Architectures"
PAGES = {
    "index": ("Home", "Trace a batch through a 32-chip Galaxy and see how sequence packing changes the work."),
    "explore": ("Explore", "How does a language model fill in missing words?"),
    "research": ("Research", "Six questions about training on new hardware"),
    "models": ("Models", "From a reference model to a full Galaxy"),
    "kernels": ("Kernels", "Where does a kernel spend its time?"),
    "reproduce": ("Reproduce", "What would it take to repeat the experiment?"),
    "journey": ("Journey", "How the research questions evolved"),
    "thesis": ("Thesis", "A guide to the study"),
}
SCRIPTS = {"index": "explore.js", "explore": "sentence.js", "kernels": "roofline.js"}
ASSETS = ("style.css", "reader.js", *SCRIPTS.values(), "404.html")
# Historical filenames point to the nearest public explanation.
ROUTES = {
    "thesis-progress": ("index", {
        "phases where journey": "journey#compiler", "found": "research",
        "bugs": "research#correctness", "numbers november": "models",
        "glossary method": "reproduce#record", "plan nnl": "thesis#status"}),
    "algorithms": ("explore", {
        "frame forward duo": "explore#forward", "reverse generate": "explore#generate",
        "attention": "explore#attention", "loss arms": "research#algorithms",
        "sources": "thesis#guide"}),
    "8b": ("models#large", {
        "short schemes terms": "models#large", "step progress": "research#scaling",
        "levers": "kernels#timing", "road": "journey#scale",
        "plan results": "thesis#status"}),
    "qs": ("models#small", {
        "dllm training": "models#small", "samples": "explore#generate",
        "steptime energy": "research#performance", "budget": "kernels#timing", "roofline": "kernels#roof",
        "done todo next": "journey#scale", "gaps": "models#evaluation"}),
    "history": ("journey#comparison", {
        "arms window": "journey#comparison", "speed": "research#performance"}),
    "evolutions": ("journey#stack", {
        "stats timeline detail lanes table rules": "journey#stack"}),
}
FILES = (*ASSETS, *(name + ".html" for name in (*PAGES, *ROUTES)))


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                if value in self.ids:
                    raise ValueError(f"duplicate id {value}")
                self.ids.add(value)
            if key in ("href", "src"):
                self.urls.append(value)


def validate(files, base=""):
    pages = {}
    for name, text in files.items():
        if re.search(r"QUEUE\.md|jrc\d{4}|claude:|/home/|/scratch/|data\.js|\.\./", text, re.I):
            raise ValueError(f"{name}: internal reference")
        if name.endswith(".html"):
            pages[name] = Page()
            pages[name].feed(text)
            pages[name].close()
    for name, page in pages.items():
        for link in page.urls:
            if link == "https://github.com/timcober/diffusion-on-dataflow":
                continue
            url = urlsplit(link.removeprefix(base))
            path = unquote(url.path).removeprefix("./") or name
            if url.scheme or url.netloc or path not in files:
                raise ValueError(f"{name}: unexpected link {link}")
            if url.fragment and (path not in pages or unquote(url.fragment) not in pages[path].ids):
                raise ValueError(f"{name}: missing target {link}")


def legacy(default, groups):
    def destination(target):
        page, mark, anchor = target.partition("#")
        return page + ".html" + mark + anchor
    routes = {key: destination(dest) for keys, dest in groups.items() for key in keys.split()}
    fallback = destination(default)
    links = " ".join(f'<a href="{url}">{url}</a>' for url in dict.fromkeys(routes.values()))
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Page moved · {TITLE}</title></head>
<body><p>This page moved. <a href="{fallback}">Continue to the project</a>.</p>
<nav>{links}</nav><script>
const routes = {json.dumps(routes)};
const key = location.hash.slice(1);
location.replace(Object.hasOwn(routes, key) ? routes[key] : "{fallback}");
</script></body></html>"""


def render(name, content, layout, base):
    label, headline = PAGES[name]
    title = TITLE if name == "index" else f"{label} · {TITLE}"
    description = PAGES["index"][1] if name == "index" else headline + " · " + TITLE
    nav = []
    for key, (text, _) in PAGES.items():
        current = ' aria-current="page"' if key == name else ""
        nav.append(f'<a href="{key}.html"{current}>{text}</a>')
    if name != "index":
        headings = re.findall(r'<section id="([a-z-]+)">\s*<h2>([^<]+)</h2>', content)
        if not headings or len(headings) != content.count("<section"):
            raise ValueError(f"{name}: each chapter needs an id and heading")
        toc = "".join(f'<a href="#{key}">{text}</a>' for key, text in headings)
        content = f"""<div class="sky"><div class="wrap intro">
<p class="label">{label} / {list(PAGES).index(name):02d}</p><h1>{headline}</h1></div></div>
<div class="wrap reading"><aside><nav class="chapters" aria-label="On this page">
<progress max="{len(headings)}" value="1" aria-label="Current section"></progress>{toc}</nav>
<button id="mode" aria-pressed="false" hidden>Show method notes</button></aside>
<article>{content}</article></div>"""
    nxt = list(PAGES)[(list(PAGES).index(name) + 1) % len(PAGES)]
    script = f'<script defer src="{SCRIPTS[name]}"></script>' if name in SCRIPTS else ""
    meta = ""
    if base:
        url = escape(base + name + ".html")
        meta = f"""<link rel="canonical" href="{url}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{escape(base)}share.png">
<meta property="og:image:alt" content="Diffusion on Dataflow Architectures">
<meta name="twitter:card" content="summary_large_image">"""
    return layout.substitute(title=escape(title), description=escape(description), metadata=meta,
                             script=script, nav="".join(nav), body=content,
                             nextpage=nxt + ".html", nextname=PAGES[nxt][0])


def build(root=ROOT, base=""):
    if base and not re.fullmatch(r"https://[A-Za-z0-9.-]+/diffusion-on-dataflow/", base):
        raise ValueError("Expected HTTPS project URL ending in /diffusion-on-dataflow/")
    source, output = root / "website", root / "dist"
    if source.is_symlink() or output.is_symlink():
        raise ValueError("unexpected linked directory")

    def read(name):
        path = source / name
        if path.is_symlink():
            raise ValueError(f"unexpected linked file {name}")
        return path.read_text(encoding="utf-8")

    layout = Template(read("layout.html"))
    files = {name: read(name) for name in ASSETS}
    for key in PAGES:
        files[key + ".html"] = render(key, read(key + ".html"), layout, base)
    for key, routes in ROUTES.items():
        files[key + ".html"] = legacy(*routes)
    if base:
        urls = "".join(f"<url><loc>{base}{key}.html</loc></url>" for key in PAGES)
        files["sitemap.xml"] = f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>'
    validate(files, base)
    output.mkdir(exist_ok=True)
    for path in output.iterdir():
        if path.name not in (*FILES, "sitemap.xml", "share.png") or path.is_symlink() or not path.is_file():
            raise ValueError(f"unexpected file in dist: {path.name}")
    if not base:
        (output / "sitemap.xml").unlink(missing_ok=True)
    image = source / "share.png"
    if image.is_symlink() or not image.read_bytes().startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("invalid share image")
    (output / image.name).write_bytes(image.read_bytes())
    for name, text in files.items():
        (output / name).write_text(text, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="")
    build(base=parser.parse_args().base_url)
    print(f"Built {len(PAGES)} public pages and {len(ROUTES)} forwarding pages.")
