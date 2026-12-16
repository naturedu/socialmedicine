"""Check the source atlas and the offline installation served by the site."""
import json
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / "skills"
SIZES = dict(zip("ABCDEFGHIJ", (16, 30, 10, 19, 10, 12, 11, 5, 6, 4)))
EXTRAS = {"离散选择实验", "马尔可夫模型", "文献耦合", "跨队列协调"}


class MethodAtlas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lookup = runpy.run_path(str(SKILLS / "scripts/method_lookup.py"))
        cls.catalog = cls.lookup["load"]()

    def search(self, term):
        return self.lookup["match"](term, *self.catalog)[0]

    def test_catalog_and_aliases(self):
        cards, examples, topics = self.catalog
        ids = [f"{a}{i}" for a, n in SIZES.items() for i in range(1, n + 1)]
        methods = json.loads((ROOT / "data/methods.json").read_text(encoding="utf-8-sig"))
        self.assertCountEqual(ids, [m["id"] for m in methods])
        self.assertEqual(set(cards), set(ids) | EXTRAS)
        self.assertEqual((len(examples), len(topics)), (4, 10))
        for code, (terms, *_) in cards.items():
            self.assertEqual(self.search(code.lower()), [code])
            for term in terms:
                self.assertIn(code, self.search(term), term)

    def test_chapters_and_sources(self):
        files = {}
        for code, card in self.catalog[0].items():
            paths = card[-1].split()
            if code not in EXTRAS:
                self.assertRegex(paths[-1], r"^references/method-authorities\.md:\d+$")
            for loc in paths:
                path, _, line = loc.partition(":")
                if path not in files:
                    files[path] = self.lookup["read"](path).splitlines()
                if line:
                    heading = files[path][int(line) - 1]
                    self.assertRegex(heading, rf"^#{{1,3}} {code} ", loc)

    def test_questions_and_ambiguous_terms(self):
        for term, expected in {
            "哪些人常去社区门诊？": ["A1", "A9"],
            "距离与就诊次数有何关联？": ["B7", "B19"],
            "开设夜诊能增加就诊量吗？": ["D6", "D7"],
            "下月需要准备多少号源？": ["E9", "E8"],
            "主题分析": ["G7", "J2"], "IV": ["D2"], "F13": [],
            "F1–F12": [f"F{i}" for i in range(1, 13)],
        }.items():
            self.assertEqual(self.search(term), expected, term)

    def test_download_runs_outside_repository(self):
        with tempfile.TemporaryDirectory() as tmp:
            with zipfile.ZipFile(ROOT / "downloads/socialmedicineskills.zip") as archive:
                self.assertTrue(all(".." not in Path(k).parts and k.startswith("socialmedicineskills/") for k in archive.namelist()))
                archive.extractall(tmp)
            skill = Path(tmp) / "socialmedicineskills"
            for name in ("SKILL.md", "assets/method-atlas.html", "assets/data/method-guide.json"):
                self.assertTrue((skill / name).is_file(), name)
            result = subprocess.run(
                [sys.executable, "-I", "-X", "utf8", str(skill / "scripts/method_lookup.py"),
                 "USP", "GEE", "CFIR", "F12", "DCE"],
                cwd=tmp, capture_output=True, encoding="utf-8", timeout=30,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            for code in ("A10", "B19", "F11", "F12", "离散选择实验"):
                self.assertIn(self.catalog[0][code][0][0], result.stdout)
