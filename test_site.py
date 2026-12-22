import json
from pathlib import Path
import shutil
import tempfile
import unittest

from build import FILES, PAGES, ROOT, Page, build, validate


class PublicSite(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root / "website"
        shutil.copytree(ROOT / "website", self.source)

    def test_isolated_repeatable_build(self):
        (self.source / "private.txt").write_text("leave out")
        build(self.root)
        build(self.root)
        output = self.root / "dist"
        self.assertEqual({p.name for p in output.iterdir()}, set(FILES) | {"share.png"})
        for name in ("style.css", "reader.js", "share.png"):
            self.assertEqual((output / name).read_bytes(), (self.source / name).read_bytes())

    def test_stale_output_stops_deployment(self):
        build(self.root)
        (self.root / "dist/review.csv").touch()
        with self.assertRaisesRegex(ValueError, "unexpected file"):
            build(self.root)

    def test_no_linked_sources(self):
        (self.source / "index.html").rename(self.root / "private.html")
        (self.source / "index.html").symlink_to(self.root / "private.html")
        with self.assertRaisesRegex(ValueError, "linked file"):
            build(self.root)

    def test_invalid_links(self):
        for href in ("../../notes/a.md", "/style.css", "missing.html",
                     "#missing", "https://example.org", "data.js"):
            with self.subTest(href=href), self.assertRaises(ValueError):
                validate({"index.html": f'<a href="{href}">Read</a>'})

    def test_duplicate_anchor(self):
        with self.assertRaisesRegex(ValueError, "duplicate id"):
            validate({"index.html": '<p id="a"></p><p id="a"></p>'})

    def test_internal_markers(self):
        for marker in ("QUEUE.md", "claude:search", "/home/user", "jrc0000"):
            with self.subTest(marker=marker), self.assertRaises(ValueError):
                validate({"index.html": "Hello", "explore.js": marker})

    def test_pages_metadata(self):
        base = "https://example.github.io/diffusion-on-dataflow/"
        build(self.root, base)
        site = self.root / "dist"
        self.assertIn(base + "research.html", (site / "sitemap.xml").read_text())
        self.assertNotIn("404.html", (site / "sitemap.xml").read_text())
        self.assertIn(base + "share.png", (site / "index.html").read_text())
        with self.assertRaises(ValueError):
            build(self.root, "https://example.github.io/")
        build(self.root)
        self.assertFalse((site / "sitemap.xml").exists())
        self.assertNotIn("example.github.io", (site / "index.html").read_text())

    def test_cross_page_targets(self):
        files = {"index.html": '<a href="other.html#topic">Topic</a>',
                 "other.html": '<h1 id="topic">Topic</h1>'}
        validate(files)
        files["other.html"] = "<h1>Moved</h1>"
        with self.assertRaisesRegex(ValueError, "missing target"):
            validate(files)

    def test_legacy_pages(self):
        build(self.root)
        for old in ("thesis-progress", "8b", "qs", "evolutions", "history", "algorithms"):
            page = (self.root / f"dist/{old}.html").read_text()
            self.assertIn("location.replace", page)
            self.assertIn("noindex", page)

    def test_interactive_pages_and_glossary(self):
        build(self.root)
        site = self.root / "dist"
        for page, script in (("explore", "sentence"), ("reproduce", "configure"),
                             ("glossary", "glossary"), ("models", "pipeline")):
            with self.subTest(page=page):
                html = (site / (page + ".html")).read_text()
                self.assertIn(f'<script defer src="{script}.js">', html)
                self.assertIn('href="glossary.html"', html)
        self.assertIn("glossary.html#terms", (site / "thesis-progress.html").read_text())

    def test_missing_glossary_definition(self):
        glossary = self.source / "glossary.html"
        glossary.write_text(glossary.read_text().replace('id="bf16"', 'id="removed"'))
        with self.assertRaisesRegex(ValueError, "missing target glossary.html#bf16"):
            build(self.root)

    def test_search_destinations(self):
        build(self.root)
        site = self.root / "dist"
        script = (site / "library.js").read_text()
        topics, _ = json.JSONDecoder().raw_decode(script.split("const topics = ")[1])
        urls = {topic["url"] for topic in topics}
        self.assertEqual(len(urls), len(topics))
        self.assertEqual({url.split(".")[0] for url in urls}, set(PAGES))
        for url in urls:
            name, fragment = url.split("#")
            page = Page()
            page.feed((site / name).read_text())
            self.assertIn(fragment, page.ids, url)

    def test_search_uses_public_fragments_only(self):
        (self.source / "private.html").write_text('<section id="draft">Unreleased</section>')
        build(self.root)
        script = (self.root / "dist/library.js").read_text()
        self.assertNotIn("Unreleased", script)
        self.assertIn("explore.html#attention", script)
        self.assertIn("glossary.html#bf16", script)

    def test_core_walkthrough(self):
        build(self.root)
        home = (self.root / "dist/index.html").read_text()
        lesson = (self.root / "dist/kernels.html").read_text()
        self.assertIn('href="kernels.html#dataflow"', home)
        self.assertIn('href="index.html#galaxy"', lesson)
        self.assertIn('src="chip.js"', lesson)
        for view in ("chip-view", "core-view", "math-view"):
            self.assertIn(f'id="{view}"', lesson)
        with self.assertRaisesRegex(ValueError, "unexpected link"):
            validate({"index.html": '<a href="https://www.youtube.com/watch?v=other">Other</a>'})

    def test_offline_theme(self):
        build(self.root)
        site = self.root / "dist"
        css = (site / "style.css").read_text()
        notices = (site / "fonts.txt").read_text()
        for font in ("outfit", "yellowtail", "jetbrains-mono", "vt323"):
            filename = font + ".woff2"
            self.assertIn("url(" + filename + ")", css)
            self.assertIn(filename, notices)
            self.assertTrue((site / filename).read_bytes().startswith(b"wOF2"))
        for name in PAGES:
            html = (site / (name + ".html")).read_text()
            self.assertEqual(html.count("<h1>"), 1)
            self.assertIn('href="fonts.txt"', html)
            self.assertNotIn("fonts.googleapis.com", html)

    def test_reject_invalid_font(self):
        (self.source / "outfit.woff2").write_bytes(b"not a font")
        with self.assertRaisesRegex(ValueError, "invalid font"):
            build(self.root)
