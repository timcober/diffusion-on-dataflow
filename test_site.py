from pathlib import Path
import shutil
import tempfile
import unittest

from build import FILES, ROOT, build, validate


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
