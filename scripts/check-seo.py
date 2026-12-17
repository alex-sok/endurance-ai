"""Check the public site with Python 3. No credentials or third-party packages.

python3 scripts/check-seo.py http://127.0.0.1:3000
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview --compare-live
python3 scripts/check-seo.py https://endurancelabs.ai --sitemap-only
"""
import argparse
import csv
from io import BytesIO, StringIO
import json
from pathlib import Path
import re
from zipfile import ZipFile
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree


class NoRedirects(HTTPRedirectHandler):
    def http_error_302(self, req, fp, code, msg, headers):
        return fp

    http_error_301 = http_error_303 = http_error_307 = http_error_308 = http_error_302


class Document(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.titles, self.h1, self.canonicals, self.schema = [], [], [], []
        self.links, self.ids, self.meta = set(), set(), {}
        self.section_links = {"main": set(), "footer": set()}
        self.booking_links, self.form_methods, self.required = [], [], set()
        self.section = None
        self.head = False
        self.capture = None
        self.feed(body)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "head":
            self.head = True
        if tag == "meta":
            name = attrs.get("name", attrs.get("property"))
            self.meta.setdefault(name, []).append(attrs.get("content", ""))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs["href"])
        if tag in self.section_links:
            self.section = tag
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
            if "nav-cta" in attrs.get("class", "").split():
                self.booking_links.append(attrs["href"])
            if self.section:
                self.section_links[self.section].add(attrs["href"])
        if tag == "form":
            self.form_methods.append(attrs.get("method", "get").lower())
        if tag in {"input", "select", "textarea"} and "required" in attrs:
            self.required.add(attrs.get("name"))
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if (tag == "title" and self.head) or tag == "h1" or (
            tag == "script" and attrs.get("type") == "application/ld+json"
        ):
            self.capture, self.buffer = tag, []

    def handle_data(self, data):
        if self.capture:
            self.buffer.append(data)

    def handle_endtag(self, tag):
        if tag == self.section:
            self.section = None
        if tag == "head":
            self.head = False
        if tag == self.capture:
            text = "".join(self.buffer).strip()
            if tag == "script":
                data = json.loads(text)
                self.schema.extend(data.get("@graph", [data]))
            else:
                (self.titles if tag == "title" else self.h1).append(text)
            self.capture = None


args = argparse.ArgumentParser(description=__doc__)
args.add_argument("base")
args.add_argument("--preview", action="store_true", help="Require a noindex response header")
args.add_argument("--sitemap-only", action="store_true", help="Check robots.txt and sitemap delivery without crawling pages")
args.add_argument("--compare-live", action="store_true", help="Check that every current production URL survives the release")
options = args.parse_args()
origin = "https://endurancelabs.ai"
opener = build_opener(NoRedirects)


def fetch(path, expected=200, *, base=options.base):
    request = Request(base.rstrip("/") + path, headers={"User-Agent": "EnduranceSEOCheck/1.0"})
    with opener.open(request, timeout=20) as response:
        assert response.status == expected, (request.full_url, response.status, response.headers.get("Location"))
        return response.headers, response.read()


agents = ("Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot")


def read_sitemap(base, preview=False):
    # Check the exact submitted path. A redirect, a login screen or a robots
    # exclusion can make a well-formed sitemap unreachable to a crawler.
    rules = RobotFileParser()
    rules.parse(fetch("/robots.txt", base=base)[1].decode().splitlines())
    assert rules.site_maps() == [origin + "/sitemap.xml"], (base, "Unexpected sitemap reference", rules.site_maps())
    for agent in agents:
        assert rules.can_fetch(agent, origin + "/sitemap.xml"), (base, agent, "sitemap blocked by robots.txt")
    headers, body = fetch("/sitemap.xml", base=base)
    assert headers.get_content_type() in {"application/xml", "text/xml"}, (base, "Sitemap MIME type", headers.get_content_type())
    if preview:
        assert "noindex" in headers.get("X-Robots-Tag", "").lower(), (base, "Preview sitemap missing noindex")
    xml = ElementTree.fromstring(body.decode("utf-8"))
    ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    assert xml.tag == ns + "urlset" and len(xml) > 0, (base, "Expected a sitemap URL set")
    urls = []
    for entry in xml:
        assert entry.tag == ns + "url" and len(entry.findall(ns + "loc")) == 1, (base, "Invalid sitemap entry")
        url = entry.findtext(ns + "loc")
        path = urlsplit(url).path
        assert path.startswith("/") and url == origin + path, (base, "Expected a production URL", url)
        for agent in agents:
            assert rules.can_fetch(agent, url), (base, agent, "disallowed", url)
        urls.append(url)
    assert len(set(urls)) == len(urls), (base, "Duplicate sitemap entries")
    return rules, urls


rules, urls = read_sitemap(options.base, options.preview)
if options.compare_live:
    _, live_urls = read_sitemap(origin)
    missing = set(live_urls) - set(urls)
    assert not missing, ("Live URLs missing from the release sitemap", sorted(missing))
    print(f"Retained all {len(live_urls)} live URLs and found {len(urls) - len(live_urls)} additions.")
if options.sitemap_only:
    print(f"Passed sitemap delivery and crawl rules for {len(urls)} URLs at {options.base}.")
    raise SystemExit(0)

for agent in agents:
    for private in ("/admin/", "/mission/example"):
        assert not rules.can_fetch(agent, origin + private), (agent, private)
priorities = (Path(__file__).resolve().parents[1] / "docs/indexing-priorities.txt").read_text().splitlines()
assert priorities and len(priorities) == len(set(priorities)), "Missing or duplicate inspection priorities"
assert set(priorities) <= set(urls), ("Priority URLs missing from sitemap", set(priorities) - set(urls))
paths = {urlsplit(url).path for url in urls}
guides = {"/guides/unbilled-loads", "/guides/mcleod-order-entry", "/guides/freight-commission-audit"}
assert guides | {"/guides"} <= paths
brain_os = {"/brain-os", "/brain-os/technical", "/brain-os/use-cases"}
assert brain_os | {"/", "/about", "/values", "/brain", "/brain/pricing", "/margins",
                   "/margins/pricing", "/margins/proof", "/logistics/new/",
                   "/use-cases/freight-brokerage", "/demos", "/pricing", "/book"} <= paths
assert not paths.intersection({"/logistics", "/investments", "/system", "/admin", "/mission"})
pages, images, titles, descriptions = {}, set(), set(), set()
for url in urls:
    path = urlsplit(url).path
    headers, raw = fetch(path)
    blocked = "noindex" in headers.get("X-Robots-Tag", "").lower()
    assert blocked == options.preview, (path, "unexpected X-Robots-Tag")
    doc = pages[path] = Document(raw.decode())
    assert len(doc.titles) == len(doc.h1) == 1 and doc.titles[0] and doc.h1[0], (path, "title or H1")
    assert doc.titles[0] not in titles, (path, "duplicate title")
    titles.add(doc.titles[0])
    description, = doc.meta["description"]
    assert description and description not in descriptions, (path, "missing or duplicate description")
    descriptions.add(description)
    # Next serializes the site root without its optional trailing slash.
    canonical = origin if path == "/" else url
    assert doc.meta["og:url"] == [canonical], (path, "incorrect share URL")
    directives = [s for key in ("robots", "googlebot", "bingbot") for s in doc.meta.get(key, [])]
    if not options.preview:
        directives.extend(headers.get_all("X-Robots-Tag", []))
    for value in directives:
        assert not re.search(r"\b(noindex|nosnippet|none)\b|max-snippet:\s*0\b", value, re.I), (path, value)
    # The proxied marketplace owns its own HTML and share artwork.
    if path == "/logistics/new/":
        continue
    assert doc.canonicals == [canonical], (path, doc.canonicals)
    # A footer link alone can mask a missing or misdirected primary CTA.
    booking = "#booking" if path == "/book" else "/book"
    assert doc.booking_links == [booking], (path, "booking CTA", doc.booking_links)
    if path != "/":
        location = fetch(path + "/?utm_source=check", 308)[0]["Location"]
        assert urljoin(options.base, location) == urljoin(options.base, path + "?utm_source=check"), (path, location)
    assert doc.meta["og:title"] == doc.meta["twitter:title"] == doc.titles, path
    assert doc.meta["og:description"] == doc.meta["twitter:description"] == [description], path
    image, = doc.meta["og:image"]
    assert image.startswith(origin + "/") and doc.meta["twitter:image"] == [image], path
    images.add(urlsplit(image).path)

booking_page = pages["/book"]
assert booking_page.form_methods == ["post"], "Booking details must never appear in a GET URL"
assert booking_page.required == {"name", "company", "email"}, booking_page.required
assert "mailto:hello@endurancelabs.ai" in booking_page.section_links["main"]
for path in ("/pricing", "/demos", "/case-studies", "/use-cases", "/use-cases/freight-brokerage"):
    assert "/book" in pages[path].section_links["main"], (path, "missing in-page booking path")

for image in images:
    assert fetch(image)[0].get_content_type().startswith("image/"), image
for path, doc in pages.items():
    for href in doc.links:
        target = urlsplit(urljoin(origin + path, href))
        if target.netloc == urlsplit(origin).netloc and target.path in pages and target.fragment:
            assert target.fragment in pages[target.path].ids, (path, href)

# A fragment link to an industry or a hidden menu alone must not replace
# the direct links from the indexed pages and between the Brain OS pages.
for path in brain_os | {"/", "/values"}:
    missing = brain_os - {path} - pages[path].links
    assert not missing, (path, "missing direct Brain OS links", missing)
for path in ("/", "/values"):
    assert "/brain-os" in pages[path].section_links["footer"], path
console = pages["/brain-os"]
assert "Brain OS" in console.h1[0], console.h1
assert brain_os - {"/brain-os"} <= console.section_links["main"], "Missing console resources"

# Start at the homepage and follow real links in the HTML. The sitemap alone
# cannot tell us if a user or a crawler has a route to each destination.
distance = {"/": 0}
queue = ["/"]
for page in queue:
    for href in pages[page].links:
        link = urlsplit(urljoin(origin + page, href))
        if link.netloc == urlsplit(origin).netloc and link.path in pages and link.path not in distance:
            distance[link.path] = distance[page] + 1
            queue.append(link.path)
assert not paths - distance.keys(), ("Check internal links for sitemap pages", paths - distance.keys())
unreached = {url for url in priorities if distance[urlsplit(url).path] > 2}
assert not unreached, ("Priority URLs more than two links from the homepage", unreached)

# Downloads must work without a login and contain working templates, not a
# redirect or an HTML fallback at a file URL.
book = "/resources/freight-review.xlsx"
practice = "/resources/unbilled-loads-practice.csv"
for path in ("/guides", "/guides/unbilled-loads", "/guides/freight-commission-audit"):
    assert book in pages[path].links, path
assert practice in pages["/guides/unbilled-loads"].links
assert "compare" in pages["/pricing"].ids and "permissions" in pages["/guides/mcleod-order-entry"].ids
for resource in (book, practice):
    headers, payload = fetch(resource)
    assert headers.get_content_type() != "text/html", resource
    if resource == book:
        with ZipFile(BytesIO(payload)) as workbook:
            names = [tab.get("name") for tab in ElementTree.fromstring(workbook.read("xl/workbook.xml")).findall(".//{*}sheet")]
            assert names == ["Billing", "Commissions"], names
            for i in (1, 2):
                sheet = ElementTree.fromstring(workbook.read(f"xl/worksheets/sheet{i}.xml"))
                assert sheet.findall(".//{*}f") and sheet.findall(".//{*}dataValidation"), i
    else:
        rows = list(csv.reader(StringIO(payload.decode("utf-8-sig"))))
        assert [r[0] for r in rows[1:]] == ["608", "609", "610", "611"]
        assert all(len(r) == len(rows[0]) for r in rows)
for path, required in {
    "/": {"Organization", "WebSite", "WebPage"},
    "/about": {"Organization", "AboutPage"},
    "/use-cases/freight-brokerage": {"BreadcrumbList", "WebPage"},
    "/guides": {"CollectionPage"},
}.items():
    assert required <= {obj["@type"] for obj in pages[path].schema}, path
assert "/guides" in pages["/"].links and guides <= pages["/guides"].links
for path in guides | {"/brain-os/use-cases", "/brain-os/technical", "/margins/proof"}:
    doc = pages[path]
    article, = (obj for obj in doc.schema if obj["@type"] == "Article")
    assert article["url"] == article["mainEntityOfPage"] == origin + path
    assert article["headline"] == doc.h1[0], path
    assert article["publisher"]["name"] == "Endurance AI Labs"
    assert article["about"]["name"] == ("Margins" if "commission" in path or path == "/margins/proof" else "Brain OS")
    if path in guides:
        assert any(obj["@type"] == "BreadcrumbList" for obj in doc.schema), path
        assert len(article["citation"]) >= 2 and "/book" in doc.links, path
        for source in article["citation"]:
            assert source.startswith(origin + "/") and source[len(origin):] in doc.links, (path, source)
            assert urlsplit(source).path in pages, source
for path, brand in {"/": "Brain OS", "/brain": "Brain", "/margins": "Margins",
                    "/financial-ops": "Financial Ops"}.items():
    for target in (path, (path.rstrip("/") + "/pricing")):
        if target not in pages:
            continue
        page, = (obj for obj in pages[target].schema if obj["@type"] == "WebPage")
        assert page["url"] == origin + target and page["about"]["name"] == brand, target
llms_headers, llms_raw = fetch("/llms.txt")
assert llms_headers.get_content_type() == "text/plain"
assert ("noindex" in llms_headers.get("X-Robots-Tag", "")) == options.preview
reading_list = re.findall(r"\]\(([^)]+)\)", llms_raw.decode())
assert set(reading_list) <= set(urls) and len(set(reading_list)) == len(reading_list)
for path in guides | brain_os | {"/", "/demos", "/book", "/margins/proof"}:
    assert origin + path in reading_list, path
for path in ("/system", "/logistics/access", "/investments/access", "/copperline/access"):
    assert any("noindex" in s for s in Document(fetch(path)[1].decode()).meta["robots"]), path
for path in ("/demos/freight.html", "/demos/dealership.html", "/demos/construction/index.html",
             "/demos/real-estate.html", "/brain/demo", "/brain/reel", "/brain/console"):
    assert "noindex" in fetch(path)[0]["X-Robots-Tag"], path
for old, new in {
    "/index.html": "/", "/technical.html": "/brain-os/technical",
    "/technical": "/brain-os/technical", "/brain-os/case-studies": "/case-studies",
    "/logistics/new?source=check": "/logistics/new/?source=check",
}.items():
    location = fetch(old, 308)[0]["Location"]
    assert urljoin(options.base, location) == urljoin(options.base, new), (old, location)
print(f"Passed for {len(pages)} sitemap URLs, {len(priorities)} priority URLs, both downloads, "
      f"{len(images)} share images, {len(agents)} crawler policies, "
      f"{len(reading_list)} reading list URLs, booking paths, internal fragments, schema, guide sources, exclusions and redirects.")
