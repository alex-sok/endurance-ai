"""Exercise the review decisions without contacting publishers."""
import datetime as dt
import gzip
import json
from email.message import Message
from io import BytesIO
from pathlib import Path
import runpy
import unittest
from urllib.error import HTTPError
from urllib.response import addinfourl
from unittest.mock import Mock, patch

monitor = runpy.run_path(str(Path(__file__).with_name("check-citations.py")))
compare = monitor["compare"]
check = monitor["check"]
inspect = monitor["inspect"]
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

    def test_denial_diagnostics(self):
        for header, value, provider in [("cf-mitigated", "challenge", "Cloudflare"),
                                         ("Server", "AkamaiGHost", "Akamai")]:
            headers = Message()
            headers[header] = value
            error = HTTPError(catalog[0][2], 403, "Forbidden", headers, None)
            with patch.dict(check.__globals__, inspect=lambda _: (_ for _ in ()).throw(error)):
                result = check(catalog[0], {})
            self.assertEqual(result["status"], "unverified")
            self.assertIn(provider, result["reason"])

    def test_compressed_article(self):
        url = "https://docs.example.org/checks"
        headers = Message()
        headers["Content-Type"] = "text/html"
        headers["Content-Encoding"] = "gzip"
        article = "<title>Delivery</title><main>" + "Expected signatures. " * 80 + "</main>"
        opener = Mock()
        opener.return_value.open.side_effect = lambda *_a, **_kw: addinfourl(
            BytesIO(gzip.compress(article.encode())), headers, url)
        with patch.dict(inspect.__globals__, build_opener=opener):
            meta, body = inspect(url)
            self.assertEqual(meta["title"], "Delivery")
            self.assertIn("expected signatures", body)
        with patch.dict(inspect.__globals__, build_opener=opener, limit=500):
            with self.assertRaisesRegex(ValueError, "Review large"):
                inspect(url)

    def test_public_article(self):
        url = "https://help.clio.com/hc/en-us/articles/123-Test-Article"
        endpoint = "https://help.clio.com/api/v2/help_center/en-us/articles/123.json"
        article = dict(id=123, html_url=url, draft=False, locale="en-us", title="Test",
                       body="<script>hidden</script><p>" + "Budget notifications. " * 20 + "</p>")

        def fetch(data, mime="application/json"):
            headers = Message()
            headers["Content-Type"] = mime
            response = addinfourl(BytesIO(json.dumps(data).encode()), headers, endpoint)
            opener = Mock()
            opener.return_value.open.return_value = response
            with patch.dict(inspect.__globals__, build_opener=opener):
                result = inspect(url)
                self.assertEqual(opener.return_value.open.call_args.args[0].full_url, endpoint)
                return result

        meta, text = fetch({"article": article})
        self.assertEqual(meta["destination"], endpoint)
        self.assertEqual(meta["title"], "Test")
        self.assertIn("budget notifications", text)
        self.assertNotIn("hidden", text)
        for change in (dict(id=456), dict(draft=True), dict(locale="fr"), dict(html_url=url + "-other"),
                       dict(body=""), dict(title="Just a moment...")):
            with self.subTest(change=change), self.assertRaises(ValueError):
                fetch({"article": {**article, **change}})
        with self.assertRaises(ValueError):
            fetch({"article": article}, "text/html")
        with self.assertRaises(ValueError):
            fetch({"error": "restricted"})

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
