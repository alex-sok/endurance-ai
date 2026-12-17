"""Check the public site with Python 3. No credentials or third-party packages.

python3 scripts/check-seo.py http://127.0.0.1:3000
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview
"""
import argparse
import json
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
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
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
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
options = args.parse_args()
origin = "https://endurancelabs.ai"
opener = build_opener(NoRedirects)


def fetch(path, expected=200):
    request = Request(options.base.rstrip("/") + path, headers={"User-Agent": "EnduranceSEOCheck/1.0"})
    with opener.open(request, timeout=20) as response:
        assert response.status == expected, (path, response.status, response.headers.get("Location"))
        return response.headers, response.read()


assert "Sitemap: " + origin + "/sitemap.xml" in fetch("/robots.txt")[1].decode()
xml = ElementTree.fromstring(fetch("/sitemap.xml")[1])
urls = [node.text for node in xml.findall(".//{*}loc")]
assert len(set(urls)) == len(urls), "Duplicate sitemap entries"
paths = {urlsplit(url).path for url in urls}
assert {"/", "/brain-os", "/use-cases/freight-brokerage", "/demos", "/pricing",
        "/brain/pricing", "/margins/pricing", "/book", "/logistics/new/"} <= paths
assert not paths.intersection({"/logistics", "/investments", "/system", "/admin", "/mission"})
pages, images, titles, descriptions = {}, set(), set(), set()
for url in urls:
    path = urlsplit(url).path
    assert url == origin + path, url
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
    assert not any("noindex" in s for s in doc.meta.get("robots", [])), path
    # The proxied marketplace owns its own HTML and share artwork.
    if path == "/logistics/new/":
        continue
    assert doc.canonicals == [canonical], (path, doc.canonicals)
    assert doc.meta["og:title"] == doc.meta["twitter:title"] == doc.titles, path
    assert doc.meta["og:description"] == doc.meta["twitter:description"] == [description], path
    image, = doc.meta["og:image"]
    assert image.startswith(origin + "/") and doc.meta["twitter:image"] == [image], path
    images.add(urlsplit(image).path)

for image in images:
    assert fetch(image)[0].get_content_type().startswith("image/"), image
for path, doc in pages.items():
    for href in doc.links:
        target = urlsplit(urljoin(origin + path, href))
        if target.netloc == urlsplit(origin).netloc and target.path in pages and target.fragment:
            assert target.fragment in pages[target.path].ids, (path, href)
for path, required in {
    "/": {"Organization", "WebSite"},
    "/about": {"Organization", "AboutPage"},
    "/use-cases/freight-brokerage": {"BreadcrumbList"},
}.items():
    assert required <= {obj["@type"] for obj in pages[path].schema}, path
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
print(f"Passed for {len(pages)} sitemap URLs, {len(images)} share images, internal fragments, schema, exclusions and redirects.")
