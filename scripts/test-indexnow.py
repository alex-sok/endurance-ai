import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import MagicMock, call, patch
from urllib.error import HTTPError, URLError

import indexnow as idx


REVISION = "a" * 40
OLD = "b" * 40
SITEMAP = (f"<urlset><url><loc>{idx.ORIGIN}/</loc></url>"
           f"<url><loc>{idx.ORIGIN}/tools</loc></url></urlset>").encode()


def page(path="/", version=REVISION):
    canonical = idx.ORIGIN if path == "/" else idx.ORIGIN + path
    return (f'<title>Page</title><link rel="canonical" href="{canonical}">'
            f'<main>Text<a href="/tools">Go</a></main>'
            f'<script src="/assets/landing.js?v={version[:12]}"></script>').encode()


class DeploymentTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.output = Path(directory.name) / "pages.json"
        previous = self.output.with_name("previous.json")
        previous.write_text(json.dumps({"pages": {"/": "old"}}))
        argv = ["indexnow.py", "--revision", REVISION, "--wait-for-main", "owner/repo",
                "--previous", str(previous), "--output", str(self.output), "--send"]
        self.mock("sys.argv", argv)
        self.mock("builtins.print")
        self.head = self.mock("indexnow.subprocess.check_output", return_value=REVISION)
        self.delay = self.mock("indexnow.production_delay", return_value=0)
        self.sleep = self.mock("indexnow.time.sleep")
        self.fetch = self.mock("indexnow.fetch")
        self.notify = self.mock("indexnow.notify")

    def mock(self, *args, **kwargs):
        p = patch(*args, **kwargs)
        self.addCleanup(p.stop)
        return p.start()

    def test_no_public_requests_until_promoted_and_settled(self):
        self.delay.side_effect = [None, None, 10]
        self.sleep.side_effect = lambda seconds: self.fetch.assert_not_called()
        self.fetch.side_effect = [page(), SITEMAP, page("/tools"), page()]
        idx.main()
        self.assertEqual(self.sleep.call_args_list, [call(8), call(8), call(10)])
        self.notify.assert_called_once_with(["/", "/tools"])

    def test_superseded_while_waiting_never_scans(self):
        self.delay.return_value = None
        self.head.side_effect = [REVISION, OLD]
        idx.main()
        self.fetch.assert_not_called()
        self.notify.assert_not_called()
        self.assertFalse(self.output.exists())

    @patch("indexnow.time.monotonic", side_effect=[0, 60])
    def test_missing_deployment_status_still_requires_public_verification(self, clock):
        self.delay.return_value = None
        self.fetch.return_value = b'<meta name="robots" content="noindex">' + page()
        with self.assertRaisesRegex(ValueError, "Excluded page"):
            idx.main()
        self.notify.assert_not_called()

    def test_waits_for_one_consistent_snapshot_then_sends_once(self):
        self.fetch.side_effect = [
            page(version=OLD),                         # deployment still rolling out
            page(), SITEMAP, page("/tools", OLD),      # mixed releases
            page(), SITEMAP, page("/tools"), page(version=OLD),  # changed during scan
            page(), SITEMAP, page("/tools"), page(),
        ]
        idx.main()
        self.assertEqual(self.sleep.call_count, 3)
        self.notify.assert_called_once_with(["/", "/tools"])
        self.assertEqual(json.loads(self.output.read_text()), {
            "revision": REVISION,
            "pages": {p: idx.Page(page(p).decode()).digest(p) for p in ["/", "/tools"]},
        })

    def test_newer_main_discards_completed_scan(self):
        self.head.side_effect = [REVISION, OLD]
        self.fetch.side_effect = [page(), SITEMAP, page("/tools"), page()]
        idx.main()
        self.notify.assert_not_called()
        self.assertFalse(self.output.exists())

    def test_only_transient_gateway_errors_wait(self):
        self.fetch.side_effect = [HTTPError(idx.ORIGIN, 503, "Unavailable", {}, None),
                                  HTTPError(idx.ORIGIN, 403, "Forbidden", {}, None)]
        with self.assertRaises(HTTPError) as error:
            idx.main()
        self.assertEqual(error.exception.code, 403)
        self.sleep.assert_called_once()
        self.notify.assert_not_called()

    @patch("indexnow.time.monotonic", side_effect=[0, 360])
    def test_unpublished_revision_times_out(self, clock):
        self.fetch.return_value = b"missing release"
        with self.assertRaisesRegex(idx.RevisionPending, "no release marker"):
            idx.main()
        self.sleep.assert_not_called()
        self.notify.assert_not_called()
        self.assertFalse(self.output.exists())

    def test_policy_violation_fails_immediately(self):
        self.fetch.return_value = b'<meta name="robots" content="noindex">' + page()
        with self.assertRaisesRegex(ValueError, "Excluded page"):
            idx.main()
        self.sleep.assert_not_called()
        self.notify.assert_not_called()
        self.assertFalse(self.output.exists())

    def test_ambiguous_submission_failure_is_never_replayed(self):
        self.fetch.side_effect = [page(), SITEMAP, page("/tools"), page()]
        self.notify.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            idx.main()
        self.notify.assert_called_once()
        self.assertFalse(self.output.exists())


class PublicationTests(unittest.TestCase):
    @patch("indexnow.time.time", return_value=100)
    @patch("indexnow.subprocess.check_output")
    def test_production_status_for_this_revision(self, gh, now):
        gh.side_effect = ["", "42", "", "42", "94", "42", "50"]
        self.assertIsNone(idx.production_delay("owner/repo", REVISION))
        endpoint = gh.call_args.args[0][2]
        self.assertIn(f"sha={REVISION}&environment=Production", endpoint)
        self.assertIsNone(idx.production_delay("owner/repo", REVISION))
        self.assertIn("deployments/42/statuses", gh.call_args.args[0][2])
        self.assertEqual(idx.production_delay("owner/repo", REVISION), 10)
        self.assertEqual(idx.production_delay("owner/repo", REVISION), 0)

    @patch("builtins.print")
    @patch("indexnow.subprocess.check_output", side_effect=subprocess.TimeoutExpired("gh", 10))
    def test_status_timeout_falls_back_to_direct_scan(self, gh, log):
        self.assertEqual(idx.production_delay("owner/repo", REVISION), 0)

    @patch("builtins.print")
    @patch("indexnow.build_opener")
    def test_only_get_timeouts_get_a_second_attempt(self, opener, log):
        response = MagicMock()
        response.__enter__.return_value.status = 200
        response.__enter__.return_value.read.return_value = b"page"
        request = opener.return_value.open
        request.side_effect = [URLError(TimeoutError()), response]
        self.assertEqual(idx.fetch("/"), b"page")
        self.assertEqual(request.call_count, 2)
        request.reset_mock()
        request.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            idx.fetch("/")
        self.assertEqual(request.call_count, 2)
        request.reset_mock()
        request.side_effect = URLError("certificate failure")
        with self.assertRaises(URLError):
            idx.fetch("/")
        request.assert_called_once()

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
