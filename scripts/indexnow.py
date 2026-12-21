"""Compare published page content. A missing baseline takes a snapshot without notifying."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from xml.etree import ElementTree

HOST = "endurancelabs.ai"
ORIGIN = "https://" + HOST
ENDPOINT = "https://api.indexnow.org/indexnow"
KEY = "3f9f076ac90383e4a230b171b2400caf"
PUBLIC_PATH = re.compile(r"/(?:[a-z0-9-]+(?:/[a-z0-9-]+)*)?")
PRIVATE = {"admin", "api", "mission", "portal", "system", "test", "staging", "investments", "logistics", "copperline", "proposals"}
RELEASE = re.compile(rb"assets/landing\.js\?v=([0-9a-f]{12})(?![0-9a-f])")
POLL_SECONDS = 8
# A route still served the prior build eight seconds after production promotion.
SETTLE_SECONDS = 2 * POLL_SECONDS


class RevisionPending(Exception):
    """A public page is not yet serving the requested release."""


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(path):
    req = Request(ORIGIN + path, headers={"User-Agent": "EndurancePublishCheck/1.0"})
    # urllib can wrap a connection timeout, or raise a read timeout directly.
    for attempt in range(2):
        try:
            with build_opener(Direct).open(req, timeout=25) as response:
                if response.status != 200 or "noindex" in ",".join(response.headers.get_all("X-Robots-Tag", [])).lower():
                    raise ValueError("Unexpected status or indexing policy for " + path)
                return response.read()
        except (TimeoutError, URLError) as exc:
            if attempt or not isinstance(getattr(exc, "reason", exc), TimeoutError):
                raise
            print(f"Timed out reading {path}, trying this GET once more.", file=sys.stderr)


def public_path(path):
    return bool(PUBLIC_PATH.fullmatch(path)) and path.split("/")[1] not in PRIVATE


def inventory(xml):
    urls = [node.findtext("{*}loc") for node in ElementTree.fromstring(xml)]
    paths = []
    for url in urls:
        if url == ORIGIN + "/logistics/new/":  # managed by an external deployment
            continue
        path = urlsplit(url).path
        if url != ORIGIN + path or not public_path(path):
            raise ValueError("Unexpected sitemap URL: " + repr(url))
        paths.append(path)
    if "/" not in paths or len(paths) != len(set(paths)):
        raise ValueError("Incomplete or duplicate sitemap entries")
    return sorted(paths)


class Page(HTMLParser):
    # Ignore per-deploy scripts, nonces, assets and navigation outside <main>.
    def __init__(self, html):
        super().__init__()
        self.main = self.title = self.skip = False
        self.canonical, self.parts = [], []
        self.feed(html)

    def handle_starttag(self, tag, pairs):
        a = dict(pairs)
        if tag == "meta" and a.get("name") in ("robots", "googlebot", "bingbot"):
            if "noindex" in a.get("content", "").lower():
                raise ValueError("Excluded page in sitemap")
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a["href"])
        if tag == "meta" and a.get("name") == "description":
            self.parts.append(a["content"])
        if tag == "main":
            self.main = True
        if tag == "title" and not self.main:
            self.title = True
        if tag in ("script", "style"):
            self.skip = True
        if self.main and tag == "a":
            self.parts.append(a.get("href", ""))
        if self.main and tag == "img" and a.get("alt"):
            self.parts.append(a["alt"])

    def handle_endtag(self, tag):
        if tag == "main":
            self.main = False
        if tag == "title":
            self.title = False
        if tag in ("script", "style"):
            self.skip = False

    def handle_data(self, data):
        if (self.main or self.title) and not self.skip:
            self.parts.append(data)

    def digest(self, path):
        if self.canonical != [ORIGIN if path == "/" else ORIGIN + path] or len(self.parts) < 3:
            raise ValueError("Missing public content or canonical mismatch: " + path)
        return sha256(" ".join(" ".join(self.parts).split()).encode()).hexdigest()


def verified_html(path, revision):
    html = fetch(path)
    versions = {v.decode() for v in RELEASE.findall(html)}
    if versions != {revision[:12]}:
        seen = ", ".join(sorted(versions)) or "no release marker"
        raise RevisionPending(f"{path} served {seen}, expected {revision[:12]}")
    return html


def snapshot(revision):
    if not re.fullmatch("[0-9a-f]{40}", revision):
        raise ValueError("Invalid production revision")

    def digest(path):
        return Page(verified_html(path, revision).decode()).digest(path)

    # Fingerprint the same homepage response that established readiness.
    pages = {"/": digest("/")}
    paths = inventory(fetch("/sitemap.xml"))
    paths.remove("/")
    with ThreadPoolExecutor(max_workers=4) as pool:
        pages.update(zip(paths, pool.map(digest, paths)))
    verified_html("/", revision)
    return {"revision": revision, "pages": pages}


def production_delay(repository, revision):
    """Seconds remaining after Vercel promotion, or None if still pending."""
    deployments = f"repos/{repository}/deployments"

    def lookup(endpoint, query):
        return subprocess.check_output(["gh", "api", endpoint, "--jq", query], text=True, timeout=10).strip()

    try:
        deployment = lookup(
            f"{deployments}?sha={revision}&environment=Production&per_page=1",
            '.[0] | select(.creator.login == "vercel[bot]") | .id',
        )
        if not deployment:
            return None
        promoted = lookup(
            f"{deployments}/{deployment}/statuses?per_page=1",
            '.[0] | select(.creator.login == "vercel[bot]" and .state == "success") | .created_at | fromdateiso8601',
        )
    except subprocess.SubprocessError:
        print("Deployment status unavailable. Checking the public site directly.", file=sys.stderr)
        return 0
    if not promoted:
        return None
    return max(0, min(SETTLE_SECONDS, int(promoted) + SETTLE_SECONDS - time.time()))


def wait_for_main(revision, repository):
    def still_current():
        head = subprocess.check_output(
            ["gh", "api", f"repos/{repository}/commits/main", "--jq", ".sha"], text=True
        ).strip()
        if not re.fullmatch("[0-9a-f]{40}", head):
            raise ValueError("Could not determine the current main revision")
        return head == revision

    # Only the read-only scan can repeat. Never replay a submission.
    started = time.monotonic()
    deadline = started + 360
    waiting_for_vercel = True
    while still_current():
        # Deployment metadata only schedules the first read. The public pages
        # remain authoritative even if GitHub never receives a status.
        if waiting_for_vercel:
            delay = production_delay(repository, revision)
            if delay is None and time.monotonic() - started < 60:
                print("Waiting for Vercel to publish this revision.", file=sys.stderr)
                time.sleep(POLL_SECONDS)
                continue
            waiting_for_vercel = False
            if delay:
                print(f"Vercel published this revision. Waiting {delay:.1f}s before scanning.", file=sys.stderr)
                time.sleep(delay)
                continue

        try:
            current = snapshot(revision)
        except (RevisionPending, HTTPError) as exc:
            if isinstance(exc, HTTPError) and exc.code not in (502, 503, 504):
                raise
            if time.monotonic() + POLL_SECONDS > deadline:
                raise
            print(f"{exc}. Waiting for production to settle.", file=sys.stderr)
            time.sleep(POLL_SECONDS)
        else:
            if still_current():
                return current
            break
    print("Superseded by a newer push to main. Skipping publication.")
    return None


def changes(before, after):
    old, new = before["pages"], after["pages"]
    if not old or not new or not all(public_path(p) for p in set(new) | set(old)):
        raise ValueError("Invalid public page inventory")
    return sorted(p for p in set(new) | set(old) if old.get(p) != new.get(p))


def notify(paths):
    if not paths:
        return
    if len(paths) > 10000 or not all(public_path(p) for p in paths):
        raise ValueError("Invalid IndexNow batch")
    if fetch("/" + KEY + ".txt").decode().strip() != KEY:
        raise ValueError("Production does not serve the expected IndexNow key")
    payload = {"host": HOST, "key": KEY, "urlList": [ORIGIN + p for p in paths]}
    request = Request(ENDPOINT, data=json.dumps(payload).encode(),
                      headers={"Content-Type": "application/json; charset=utf-8"})
    with build_opener(Direct).open(request, timeout=30) as response:
        if response.status not in (200, 202):
            raise ValueError("Unexpected IndexNow status: " + str(response.status))
        print("IndexNow HTTP", response.status, "for", len(paths), "URLs. This does not confirm indexing.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--revision", required=True)
    parser.add_argument("--previous", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--send", action="store_true", help="Send only the difference after live verification")
    parser.add_argument("--wait-for-main", metavar="OWNER/REPO", help="Wait for a consistent release while this revision is main")
    args = parser.parse_args()
    current = wait_for_main(args.revision, args.wait_for_main) if args.wait_for_main else snapshot(args.revision)
    if current is None:
        return
    if args.previous:
        updated = changes(json.loads(args.previous.read_text()), current)
        print(len(updated), "changes among", len(current["pages"]), "current pages", flush=True)
        for path in updated:
            print(ORIGIN + path)
        if args.send:
            notify(updated)
    else:
        print("Recorded baseline for", len(current["pages"]), "public pages. No submission.")
    args.output.write_text(json.dumps(current, indent=2) + "\n")


if __name__ == "__main__":
    main()
