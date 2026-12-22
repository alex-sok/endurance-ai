"""Compare publisher pages with the last reviewed versions. Never update the baseline here."""
import argparse
import concurrent.futures
import datetime as dt
import gzip
from io import BytesIO
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request

root = Path(__file__).resolve().parents[1]
source = root / "app/evidence/references.ts"
baseline = root / "docs/citation-baseline.json"
limit = 12 * 1024 * 1024


def catalog():
    text = source.read_text(encoding="utf-8").split("} as const;")[0]
    rows = re.findall(r'  (\w+): \{\s+label: "([^"]+)",\s+url: "(https://[^"]+)",\s+note: "([^"]+)"', text)
    assert rows and len(rows) == text.count("url: ") == len({r[2] for r in rows}), "Check reference format or duplicate URL"
    return rows


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = self.main = self.heading = 0
        self.text, self.body, self.title = [], [], []

    def handle_starttag(self, tag, attrs):
        if tag in ("nav", "script", "style", "noscript", "footer", "svg", "aside"):
            self.skip += 1
        elif tag in ("article", "main"):
            self.main += 1
        elif tag == "title":
            self.heading += 1

    def handle_endtag(self, tag):
        if tag in ("nav", "script", "style", "noscript", "footer", "svg", "aside"):
            self.skip = max(0, self.skip - 1)
        elif tag in ("article", "main"):
            self.main = max(0, self.main - 1)
        elif tag == "title":
            self.heading = max(0, self.heading - 1)

    def handle_data(self, data):
        if not self.skip:
            self.text.append(data)
            if self.heading:
                self.title.append(data)
            if self.main:
                self.body.append(data)


def normalize(text):
    return " ".join(re.findall(r"[a-z0-9]+", text.lower()))


def fingerprint(text):
    # Keep digests, never the publisher's article. Use a rolling window so
    # a new heading won't change every following group of words.
    words = normalize(text).split()
    return sorted({hashlib.sha256(" ".join(words[i:i+6]).encode()).hexdigest()[:10]
                   for i in range(len(words)-5)})[:64]


class PublisherOnly(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        dest = urlsplit(newurl)
        if dest.scheme != "https" or dest.netloc != urlsplit(req.full_url).netloc:
            raise HTTPError(req.full_url, code, "Publisher changed", headers, fp)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def clio_article(raw, url, article_id):
    # Zendesk's public, localized article endpoint exposes the same article as
    # the reader-facing link. Never substitute a different article or a draft.
    payload = json.loads(raw)
    article = payload.get("article") if isinstance(payload, dict) else None
    if (not isinstance(article, dict) or article.get("id") != int(article_id)
            or article.get("locale") != "en-us" or article.get("draft") is not False
            or article.get("html_url") != url):
        raise ValueError("Clio article identity or publication status changed")
    title, body = article.get("title"), article.get("body")
    if not isinstance(title, str) or not title.strip() or not isinstance(body, str):
        raise ValueError("Missing Clio article content")
    page = Page()
    page.feed(body)
    return title.strip()[:180], " ".join(page.text)


def inspect(url):
    clio = re.fullmatch(r"https://help\.clio\.com/hc/en-us/articles/([0-9]+)-[\w-]+", url)
    endpoint = f"https://help.clio.com/api/v2/help_center/en-us/articles/{clio[1]}.json" if clio else url
    req = Request(endpoint, headers={"User-Agent": "EnduranceLabs-CitationCheck/1.0 (+https://endurancelabs.ai/)"})
    with build_opener(PublisherOnly).open(req, timeout=18) as response:
        raw = response.read(limit + 1)
        if len(raw) > limit:
            raise ValueError("Review large file")
        if response.headers.get("Content-Encoding", "").lower() == "gzip":
            # Some documentation sites return gzip even for identity requests.
            with gzip.GzipFile(fileobj=BytesIO(raw)) as stream:
                raw = stream.read(limit + 1)
            if len(raw) > limit:
                raise ValueError("Review large file")
        dest = response.geturl().split("?")[0].split("#")[0]
        if clio:
            if response.headers.get_content_type() != "application/json":
                raise ValueError("Unexpected Clio article response")
            title, text = clio_article(raw, url, clio[1])
        elif raw.startswith(b"%PDF"):
            text = subprocess.run(["pdftotext", "-", "-"], input=raw, capture_output=True,
                                  check=True, timeout=20).stdout.decode("utf-8", "replace")
            title = urlsplit(dest).path.split("/")[-1]
        elif response.headers.get_content_type() in ("text/html", "application/xhtml+xml"):
            page = Page()
            page.feed(raw.decode(response.headers.get_content_charset() or "utf-8", "replace"))
            title = " ".join(" ".join(page.title).split())[:180]
            text = " ".join(page.body if len(" ".join(page.body)) > 350 else page.text)
        else:
            raise ValueError("Unexpected content type")
    if re.search(r"not found|access denied|just a moment|page missing|sign in to|request blocked|captcha|verify you are human|403 forbidden", title, re.I):
        raise ValueError("Check publisher response")
    if len(normalize(text)) < 240:
        raise ValueError("Insufficient visible text")
    return dict(title=title, destination=dest, fingerprints=fingerprint(text)), normalize(text)


def compare(old, fresh, text):
    if not old or old.get("url") != fresh["url"] or old.get("note") != fresh["note"]:
        return "review", "New source or edited claim"
    if not old.get("fingerprints"):
        return "review", "Now readable, needs a baseline"
    if old["destination"] != fresh["destination"]:
        return "review", "Redirect changed"
    if old.get("anchor") and normalize(old["anchor"]) not in text:
        return "review", "Supporting phrase missing"
    if normalize(old["title"]) != normalize(fresh["title"]):
        return "review", "Title changed"
    before, after = set(old["fingerprints"]), set(fresh["fingerprints"])
    retained = len(before & after) / len(before)
    if retained < .90:
        return "review", f"Content changed ({retained:.0%} sample retained)"
    reviewed = dt.date.fromisoformat(old["reviewed"])
    if (dt.date.today() - reviewed).days >= 90:
        return "review", "Quarterly editorial review due"
    return "stable", "No significant change detected"


def check(row, previous):
    key, label, url, note = row
    result = dict(url=url, note=hashlib.sha256(note.encode()).hexdigest()[:16])
    try:
        current, text = inspect(url)
        result.update(current)
        state, message = compare(previous.get(key), result, text)
    except HTTPError as exc:
        state = "broken" if exc.code in (404, 410) else "unverified"
        message = f"HTTP {exc.code}"
        if exc.code == 403 and exc.headers:
            if exc.headers.get("cf-mitigated") == "challenge":
                message += " (Cloudflare browser challenge)"
            elif exc.headers.get("Server") == "AkamaiGHost":
                message += " (Akamai access denied)"
    except (URLError, OSError, EOFError, LookupError, ValueError, subprocess.SubprocessError) as exc:
        state, message = "unverified", type(exc).__name__ if not isinstance(exc, ValueError) else str(exc)
    return dict(key=key, label=label, status=state, reason=message, **result)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", type=Path, help="JSON findings for review")
    args = parser.parse_args()
    previous = json.loads(baseline.read_text())
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda row: check(row, previous), catalog()))
    for row in results:
        old = previous.get(row["key"])
        if row["status"] == "unverified" and (
            not old or old["url"] != row["url"] or old["note"] != row["note"] or
            (dt.date.today() - dt.date.fromisoformat(old["reviewed"])).days >= 90
        ):
            row.update(status="review", reason=row["reason"] + " · manual review needed")
        if row["status"] != "stable":
            print(row["status"], row["key"], row["reason"], row["url"])
    summary = {state: sum(row["status"] == state for row in results)
               for state in ("stable", "review", "broken", "unverified")}
    print(len(results), "references", summary)
    if args.report:
        if args.report.resolve() == baseline.resolve():
            parser.error("Write findings to a separate path")
        args.report.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
    return int(bool(summary["broken"] or summary["review"]))


if __name__ == "__main__":
    raise SystemExit(main())
