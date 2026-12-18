"""Exercise the review decisions without contacting publishers."""
import datetime as dt
import json
from pathlib import Path
import runpy
import unittest
from urllib.error import HTTPError
from unittest.mock import patch

monitor = runpy.run_path(str(Path(__file__).with_name("check-citations.py")))
compare = monitor["compare"]
check = monitor["check"]
catalog = monitor["catalog"]()


class Citations(unittest.TestCase):
    def test_inventory(self):
        tracked = json.loads(monitor["baseline"].read_text())
        self.assertEqual({row[0]: row[2] for row in catalog}, {k: v["url"] for k, v in tracked.items()})
        self.assertTrue(all(r.get("anchor") or r.get("manual") for r in tracked.values()))

    def test_access(self):
        for code, expected in ((403, "unverified"), (429, "unverified"), (404, "broken"), (410, "broken")):
            error = HTTPError(catalog[0][2], code, "", {}, None)
            with patch.dict(check.__globals__, inspect=lambda _: (_ for _ in ()).throw(error)):
                self.assertEqual(check(catalog[0], {})["status"], expected)

    def test_changes(self):
        old = dict(url="https://example.com", destination="https://example.com", title="Test", note="same",
                   reviewed=dt.date.today().isoformat(), fingerprints=["abc", "xyz"], anchor="receipt")
        self.assertEqual(compare(old, old, "receipt")[0], "stable")
        self.assertEqual(compare(old, old, "unrelated")[0], "review")
        for change in (dict(url="other"), dict(title="other"), dict(destination="other"),
                       dict(note="other"), dict(fingerprints=["abc", "def"])):
            self.assertEqual(compare(old, {**old, **change}, "receipt")[0], "review")
        self.assertEqual(compare(dict(old, reviewed="2020-01-01"), old, "receipt")[0], "review")


if __name__ == "__main__":
    unittest.main()
