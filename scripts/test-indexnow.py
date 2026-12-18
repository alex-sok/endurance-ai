import json
import unittest
from unittest.mock import patch

import indexnow as idx


class PublicationTests(unittest.TestCase):
    def test_scope(self):
        for path in ["/", "/brain-os", "/use-cases/freight-brokerage"]:
            self.assertTrue(idx.public_path(path))
        for path in ["/admin", "/mission/client", "/api/auth", "/test", "/portal", "/logistics",
                     "/a?utm=x", "/a#secret", "/.", "//evil", "/a/../b", "/%2F", "https://test.endurancelabs.ai/"]:
            self.assertFalse(idx.public_path(path))
        for url in ["https://test.endurancelabs.ai/", "https://endurancelabs.ai/?c=1", idx.ORIGIN + "/mission/q"]:
            with self.assertRaises(ValueError):
                idx.inventory(f"<urlset><url><loc>{idx.ORIGIN}/</loc></url><url><loc>{url}</loc></url></urlset>")

    def test_rendered_changes(self):
        html = f'<title>Page</title><link rel="canonical" href="{idx.ORIGIN}"><main>Text<a href="/tools">Go</a><script>version</script></main>'
        signature = idx.Page(html).digest("/")
        self.assertEqual(signature, idx.Page(html.replace("version", "nonce")).digest("/"))
        for change in [html.replace("Text", "Revision"), html.replace("/tools", "/pricing")]:
            self.assertNotEqual(signature, idx.Page(change).digest("/"))
        with self.assertRaises(ValueError):
            idx.Page(html).digest("/admin")
        with self.assertRaises(ValueError):
            idx.Page('<meta name="robots" content="noindex">' + html)

    def test_only_differences(self):
        previous = {"pages": {"/": "a", "/old": "b", "/tools": "c"}}
        current = {"pages": {"/": "a", "/new": "d", "/tools": "e"}}
        self.assertEqual(idx.changes(previous, current), ["/new", "/old", "/tools"])
        self.assertEqual(idx.changes(current, current), [])

    @patch("indexnow.build_opener")
    @patch("indexnow.fetch")
    def test_notices(self, fetch, opener):
        idx.notify([])
        fetch.assert_not_called()
        fetch.return_value = b"wrong"
        with self.assertRaises(ValueError):
            idx.notify(["/tools"])
        opener.assert_not_called()
        fetch.return_value = idx.KEY.encode()
        opener.return_value.open.return_value.__enter__.return_value.status = 202
        with patch("builtins.print"):
            idx.notify(["/tools"])
        request = opener.return_value.open.call_args.args[0]
        self.assertEqual(request.full_url, idx.ENDPOINT)
        self.assertEqual(json.loads(request.data)["urlList"], [idx.ORIGIN + "/tools"])


if __name__ == "__main__":
    unittest.main()
