"""Check the public site with Python 3. No credentials or third-party packages.

python3 scripts/check-seo.py http://127.0.0.1:3000
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview --compare-live
python3 scripts/check-seo.py https://endurancelabs.ai --sitemap-only
"""
import argparse
import csv
from concurrent.futures import ThreadPoolExecutor
from datetime import date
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
        self.section_links = {"main": set(), "footer": set(), "header": set()}
        self.footer_guides = []
        self.industry_links, self.software_logos = [], []
        self.pilot_links = []
        self.calculator_links = []
        self.main_meetings = []
        self.main_options, self.main_sections = [], []
        self.main_date_inputs = []
        self.demos, self.walkthroughs = set(), set()
        self.booking_links, self.form_methods, self.required = [], [], set()
        self.sections = []
        self.copy, self.dates = [], []
        self.citation_controls = []
        self.exclude_copy = 0
        self.head = False
        self.capture = None
        self.feed(body)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "button" and "data-citation" in attrs:
            self.citation_controls.append(attrs["data-citation"])
            assert attrs.get("aria-label", "").startswith("Copy citation for ")
        if tag == "head":
            self.head = True
        if tag == "meta":
            name = attrs.get("name", attrs.get("property"))
            self.meta.setdefault(name, []).append(attrs.get("content", ""))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs["href"])
        if tag in self.section_links:
            self.sections.append(tag)
        if tag in {"script", "style", "svg", "noscript"}:
            self.exclude_copy += 1
        if tag == "time" and "main" in self.sections and "datetime" in attrs:
            self.dates.append(attrs["datetime"])
        if tag == "input" and attrs.get("type") == "date" and "main" in self.sections:
            self.main_date_inputs.append(attrs.get("value"))
        if tag == "option" and "main" in self.sections:
            self.main_options.append(attrs.get("value"))
        if tag == "section" and "main" in self.sections and "id" in attrs:
            self.main_sections.append(attrs["id"])
        if tag == "img" and "main" in self.sections and attrs.get("src", "").startswith("/assets/integrations/"):
            self.software_logos.append(urlsplit(attrs["src"]).path)
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
            if "footer" in self.sections and attrs["href"].startswith("/use-cases/"):
                self.footer_guides.append(attrs["href"])
            if "main" in self.sections:
                if attrs["href"].startswith("/use-cases/"):
                    self.industry_links.append(attrs["href"])
                if attrs["href"].startswith("/pilots/"):
                    self.pilot_links.append(attrs["href"])
                if attrs["href"].startswith("/tools/"):
                    self.calculator_links.append(attrs["href"])
                if attrs.get("data-app"):
                    self.demos.add(attrs["data-app"])
                if urlsplit(attrs["href"]).path == "/book":
                    self.main_meetings.append(attrs["href"])
                if urlsplit(attrs["href"]).path == "/book" and attrs.get("data-workflow"):
                    self.walkthroughs.add(attrs["data-workflow"])
            if "nav-cta" in attrs.get("class", "").split():
                self.booking_links.append(attrs["href"])
            if self.sections:
                self.section_links[self.sections[0]].add(attrs["href"])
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
        if "main" in self.sections and not self.exclude_copy:
            self.copy.append(data)
        if self.capture:
            self.buffer.append(data)

    def handle_endtag(self, tag):
        if tag in {"script", "style", "svg", "noscript"}:
            self.exclude_copy -= 1
        if self.sections and tag == self.sections[-1]:
            self.sections.pop()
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
args.add_argument("base", nargs="?", help="Website origin, omitted for --built-only")
args.add_argument("--built-only", action="store_true", help="Check the local build for buyer evidence and conflicting claims")
args.add_argument("--questions", type=Path, help="Local question bank with id, group, question, path and expected columns")
args.add_argument("--preview", action="store_true", help="Require a noindex response header")
args.add_argument("--sitemap-only", action="store_true", help="Check robots.txt and sitemap delivery without crawling pages")
args.add_argument("--compare-live", action="store_true", help="Check that every current production URL survives the release")
args.add_argument("--answer-report", type=Path, help="Save the question evidence checks as a CSV outside the public site")
args.add_argument("--corpus", type=Path, help="Write the owned pages' headings and main text for offline answer tests")
args.add_argument("--review", type=Path, help="Create a private offline HTML tracker for the tested sources")
options = args.parse_args()
if not __debug__:
    args.error("Checks require assertions. Run Python without optimization.")
if options.built_only == bool(options.base):
    args.error("Provide a site origin or --built-only")
if options.review and (not options.questions or options.built_only or options.sitemap_only):
    args.error("--review requires a full site crawl and a local --questions file")
origin = "https://endurancelabs.ai"


def fetch(path, expected=200, *, base=options.base):
    request = Request(base.rstrip("/") + path, headers={"User-Agent": "EnduranceSEOCheck/1.0"})
    with build_opener(NoRedirects).open(request, timeout=20) as response:
        assert response.status == expected, (request.full_url, response.status, response.headers.get("Location"))
        return response.headers, response.read()


agents = ("Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "Perplexity-User", "Claude-SearchBot")
release_days = {}


def read_dates(xml):
    for row in xml:
        path = urlsplit(row.findtext("{*}loc")).path
        values = row.findall("{*}lastmod")
        assert len(values) <= 1, path
        if values:
            stamp = values[0].text
            assert date.fromisoformat(stamp) <= date.today(), (path, stamp)
            assert path != "/logistics/new/", "Marketplace dates are maintained externally"
            release_days[path] = stamp
    assert len(release_days) >= 242, "Missing December release history"


def check_text_sitemap(body, urls):
    assert body.decode("utf-8").splitlines() == urls, "Text sitemap must match every canonical XML URL, one per line"


def read_sitemap(base, preview=False):
    # Check the exact submitted path. A redirect, a login screen or a robots
    # exclusion can make a well-formed sitemap unreachable to a crawler.
    rules = RobotFileParser()
    headers, robots = fetch("/robots.txt", base=base)
    assert headers.get_content_type() == "text/plain", (base, "robots.txt MIME type")
    rules.parse(robots.decode("utf-8-sig").splitlines())
    assert rules.site_maps() == [origin + "/sitemap.xml"], (base, "Unexpected sitemap reference", rules.site_maps())
    for agent in agents:
        assert rules.can_fetch(agent, origin + "/sitemap.xml"), (base, agent, "sitemap blocked by robots.txt")
    headers, body = fetch("/sitemap.xml", base=base)
    assert headers.get_content_type() in {"application/xml", "text/xml"}, (base, "Sitemap MIME type", headers.get_content_type())
    assert ("noindex" in headers.get("X-Robots-Tag", "").lower()) == preview, (base, "XML sitemap indexing policy")
    xml = ElementTree.fromstring(body.decode("utf-8"))
    ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    assert xml.tag == ns + "urlset" and 0 < len(xml) <= 50_000, (base, "Invalid sitemap URL set", len(xml))
    assert len(body) <= 50 * 1024 * 1024, (base, "Uncompressed sitemap exceeds 50 MB")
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
    if base == options.base:
        for agent in agents:
            assert rules.can_fetch(agent, origin + "/sitemap.txt"), (agent, "text sitemap blocked")
        headers, text = fetch("/sitemap.txt", base=base)
        assert headers.get_content_type() == "text/plain", (base, "Text sitemap MIME type")
        assert ("noindex" in headers.get("X-Robots-Tag", "").lower()) == preview, (base, "Text sitemap indexing policy")
        check_text_sitemap(text, urls)
        read_dates(xml)
    return rules, urls


research = "/research/freight-operations"
planning = "/case-studies/freight-load-planning"
planning_data = planning + "/results.csv"
table_path = research + "/observations.csv"
featured_workbook = "/resources/industry-worksheets.xlsx"
full_workbook = "/resources/operations-review.xlsx"
checklist = "/resources/buyer-review.txt"
# Tab and first example result in the original workbook's order.
calculator_examples = {
    "/tools/accessorial-revenue": ("Accessorials", 150),
    "/tools/construction-wip": ("WIP", 12000),
    "/tools/supplier-invoice": ("Receipts", 240),
    "/tools/capital-draw": ("Draws", 10000),
    "/tools/warranty-recovery": ("Warranty", 80),
    "/tools/design-fee": ("Design", 12000),
    "/tools/field-ticket": ("Tickets", 1250),
    "/tools/vendor-visits": ("Visits", 175),
    "/tools/golf-outing": ("Outings", 4300),
    "/tools/capital-call": ("Calls", 10000),
    "/tools/delivery-payout": ("Payouts", 35),
    "/tools/fee-realization": ("Realization", 200),
}
calculators = set(calculator_examples)
agent_roi = "/tools/ai-agent-roi"
finance_examples = {
    "/financial-ops/accounts-payable": ("$2,350", "$150", "$2,300", "$50"),
    "/financial-ops/duplicate-invoices": ("1098", "$420", "$0", "$30 increase"),
    "/financial-ops/collections": ("$4,600", "$1,600", "$3,000"),
    "/financial-ops/bank-reconciliation": ("$1,000", "$970", "$30", "$0 unexplained", "difference is $10", "$960 bank deposit"),
    "/financial-ops/month-end-close": ("12", "Three checks remain", "Two remain"),
}
additions = calculators | finance_examples.keys() | {research, "/trust", "/tools", agent_roi, "/products", "/financial-ops", "/crm", "/looking-glass"}
walkthroughs = {
    "/walkthroughs/late-load": "MF-1051",
    "/walkthroughs/construction-wip": "Westhaven",
    "/walkthroughs/property-screening": "D-241",
    "/walkthroughs/deal-funding": "CIT-42200",
}
additions.update({"/enterprise", "/research/workflow-costs", "/compatibility", "/demos", *walkthroughs})
practical_checks = {
    "commission-reconciliation": "shipment and rep",
    "supplier-invoice-matching": "only 70 arrived",
    "production-shortages": "promised ship date",
    "capital-draw-review": "signed progress report",
    "deal-funding-follow-up": "delivered cars",
    "unbilled-design-work": "hours left off the invoice",
    "field-ticket-billing": "signed work slips",
    "vendor-visit-verification": "cleaning company",
    "golf-outing-billing": "68 played",
    "advisory-fee-exceptions": "signed advisory agreement",
    "delivery-payout-checks": "delivery app’s settlement ID",
    "daypart-labor-review": "slow lunch",
    "billing-lockup-review": "issued bills",
}
def commercial_booking(path):
    if path == agent_roi:
        return "/book?assessment=roi"
    if path == "/":
        return "/book?assessment=page.home"
    if path in calculators or path.startswith(("/guides/", "/integrations/", "/compare/", "/workflows/")) or path in {
        "/compare", "/integrations", "/tools", "/trust", "/pilots", "/pricing",
        "/products", "/about", "/values", "/demos", "/compatibility", "/use-cases",
        "/brain-os", "/brain-os/technical", "/brain-os/use-cases", "/crm", "/looking-glass",
        "/case-studies", "/case-studies/freight-load-planning", "/use-cases/freight-brokerage",
        "/financial-ops", "/workflows", *finance_examples, *walkthroughs,
        "/enterprise", "/margins", "/margins/proof", "/margins/pricing", research, "/research/workflow-costs"
    }:
        return "/book?assessment=page." + path[1:].replace("/", ".")
    return "/book"


# Require contextual links in the rendered article, even if a footer links to the same URL.
next_steps = {
    "/integrations": {"/compatibility"},
    "/workflows": {"/pilots", "/integrations", "/compare"},
    "/compare": {"/enterprise", "/workflows", "/integrations", "/products", "/pricing#compare"},
    "/demos": set(walkthroughs),
    "/enterprise": {"/research/workflow-costs", "/trust", "/pilots", agent_roi, commercial_booking("/enterprise"),
                    "/resources/executive-business-case.txt", "/resources/vendor-scorecard.txt", "/resources/implementation-plan.txt"},
    "/research/workflow-costs": {"/enterprise", commercial_booking("/research/workflow-costs"), research},
    "/": {"/enterprise", "/research/workflow-costs", "/tools", "/guides/unbilled-loads", "/guides/mcleod-order-entry", "/trust", agent_roi},
    "/brain-os": {"/compatibility", agent_roi},
    "/trust": {agent_roi, "/pilots", "/guides/mcleod-order-entry"},
    "/pricing": {agent_roi},
    "/pilots": {agent_roi, "/trust#recovery"},
    "/tools": {agent_roi},
    "/compare/brain-os-vs-ai-assistants": {agent_roi},
    agent_roi: {"/pricing", "/pilots", "/trust#recovery", research + "#dispatch", commercial_booking(agent_roi),
                "/#how-it-works", "/guides/unbilled-loads"},
    "/guides/unbilled-loads": {"/workflows/proof-of-delivery", "/compare/brain-os-vs-workflow-automation", "/tools/accessorial-revenue"},
    "/guides/mcleod-order-entry": {"/integrations/mcleod"},
    "/guides/freight-commission-audit": {"/margins/proof#catches"},
    "/margins": {"/compare/margins-vs-spreadsheets", "/workflows/commission-reconciliation#pay-run-test"},
    "/margins/pricing": {"/compare/margins-vs-tms"},
    "/margins/proof": {"/workflows/commission-reconciliation", research + "#payroll"},
    "/brain-os/technical": {"/compare/brain-os-vs-in-house"},
    "/brain-os/use-cases": {research + "#dispatch", planning},
    "/case-studies": {research, planning},
    research: {planning, "#dispatch", "#payroll", "#observations"},
    planning: {planning_data, "/resources/open-deck-packing-list.csv", "/case-studies", "/tools/ai-agent-roi", "/use-cases/freight-brokerage",
               "/brain-os/use-cases#before-after", research + "#dispatch"},
    "/use-cases/freight-brokerage": {"/compare/brain-os-vs-ai-assistants", "/workflows/proof-of-delivery", planning,
                                     "/workflows/commission-reconciliation"},
    "/workflows/commission-reconciliation": {"/guides/freight-commission-audit#prior-runs", "/margins/proof#counting"},
    "/workflows/proof-of-delivery": {"/brain-os/use-cases#roles", "/brain-os/use-cases#before-after",
                                    "/resources/missing-pod-report.csv", "/brain-os/use-cases#missing-pod",
                                    "/guides/unbilled-loads", "/resources/unbilled-loads-practice.csv", agent_roi},
    "/financial-ops": {"/tools/supplier-invoice"},
}
reference_file = Path(__file__).resolve().parents[1] / "app/evidence/references.ts"
references = set(re.findall(r'url: "(https://[^"]+)"', reference_file.read_text(encoding="utf-8")))


# A guide can directly answer a question whose original evidence lives on
# a longer study. Preserve both sources and keep the original 480 targets.
companion_answers = {
    "/guides/unbilled-loads": ("brainOS", "missing proof of delivery", "receipt"),
    "/guides/mcleod-order-entry": ("dispatcher reviews the draft", "separate confirmation call", "TMS"),
    "/case-studies": ("Five people created 94 orders", "later voided nine", "13 void actions", "earlier orders"),
    "/brain-os/technical": ("The pause switch does not cover email", "cannot verify human approval",
                            "driver texts and load board posts", "a separate confirmation call"),
    "/trust": ("The pause switch does not cover email", "cannot verify the person’s decision",
               "audit log before retrying", "silent AI agent failure"),
    "/pricing": ("operations team’s quote on usage and integrations", "Workflow apps and onboarding are separate",
                 "don’t publish a flat rate per seat or per completed task", "spending cap per message"),
    "/compatibility": ("without replacing your ERP or TMS", "An export alone cannot save a change"),
    "/pilots": ("ready for production", "cost and accuracy targets", "a retry creates a duplicate"),
    agent_roi: ("Fictional example", "Cost per verified task", "First-year ROI is 25%", "$10,800",
                "incorrect-action rate is 2%", "$600 more", "three-year total", "Free from Endurance AI Labs",
                "No sign-up required", "human review and rework", "Hours and rates", "Save CSV",
                "three-year cost falls from $36,000 to $30,000", "Month 6", "$600/mo"),
    "/integrations": ("no QuickBooks connection", "September 22, 2026"),
    "/workflows/rate-confirmation": ("unsigned revision", "keep the current rate", "signed copy for that load"),
    "/margins/pricing": ("20 duplicate loads", "about $5,491", "20 weekly runs"),
    "/use-cases/freight-brokerage": ("brainOS by Endurance AI Labs", "Margins is Endurance AI Labs’ separate product"),
    "/brain-os/use-cases": ("open-deck truckload plan", "more than three days ago", "waits for approval"),
    "/workflows/commission-reconciliation": ("Margins by Endurance AI Labs", "blocks exact duplicates", "legitimate split",
                                           "20 duplicate loads", "difference is $0", "Review the $50 difference", "Keep both brokers"),
    "/workflows/proof-of-delivery": ("At one freight brokerage", "more than three days ago", "sends it after approval",
                                     "1 overdue POD", "Load 813", "does not establish automatic signature checks",
                                     "files the reply against the load", "Four fictional loads",
                                     "Only load 611 needs a POD request", "first nine columns"),
    "/compare": ("brainOS answers questions with sources", "TMS writes require a separately scoped workflow"),
    research: ("94 new orders", "nine later voids", "13 void actions"),
    planning: ("one shipment", "planner counted 14 trucks", "first brainOS draft proposed 16",
               "Open-deck load planning", "step decks", "7,000 lb", "assigns B twice", "fictional exercise",
               "repeat test, brainOS proposed 14", "gap fell from 2 trucks to 0",
               "answered 32 of 32 messages", "December 8 and 9, 2026", "first-party case study",
               "We did not verify what the carrier dispatched or charged", "Messages can include retries"),
}


def check_claims(copy):
    # Check the visible sources. A response from an external engine needs a separate review.
    challenges = json.loads((Path(__file__).parent.parent / "docs/claim-challenges.json").read_text(encoding="utf-8"))
    forbidden = {
        "savings": r"guaranteed (?:return|savings|payback)|guarantees? (?:a profit|savings|lower costs)",
        "availability": r"already connected|available (?:by default|out of the box)|no setup required",
        "approval": r"automatically (?:approves|authorizes|releases)|no (?:human )?review (?:needed|required)",
        "terms": r"both credits (?:apply|stack)|automatically (?:changes|amends|increases) (?:the|your)",
    }
    assert len(challenges) == len({r["question"] for r in challenges}) == 24
    sectors = [r["industry"] for r in challenges]
    assert len(set(sectors)) == 12 and all(sectors.count(s) == 2 for s in set(sectors))
    for risk in forbidden:
        assert sum(r["risk"] == risk for r in challenges) == 6, risk
    for row in challenges:
        page = copy[row["path"]]
        assert row["required"] and all(term in page for term in row["required"]), row
        overstatement = re.search(forbidden[row["risk"]], page, re.I)
        assert not overstatement, (row["question"], overstatement.group())


def check_evidence(pages):
    copy = {path: " ".join(" ".join(doc.copy).split()) for path, doc in pages.items()}
    check_claims(copy)
    older = {"/brain-os/technical": "2026-09-26", "/brain-os/use-cases": "2026-09-26", "/margins/proof": "2026-09-03"}
    dated = 0
    for path, doc in pages.items():
        for item in doc.schema:
            if item["@type"] != "Article" or path not in release_days:
                continue
            published, updated = item["datePublished"], item["dateModified"]
            assert published <= updated == release_days[path], path
            assert published == older.get(path, published), path
            assert {published, updated} <= set(doc.dates), path
            assert doc.meta.get("article:published_time") == [published], path
            assert doc.meta.get("article:modified_time") == [updated], path
            assert "Prepared " not in copy[path], path
            dated += 1
    assert dated >= 208, ("Missing article dates", dated)
    for path, n in {"/margins/pricing": 10, research: 10, planning: 2, "/trust": 7}.items():
        doc = pages[path]
        assert len(doc.citation_controls) == len(set(doc.citation_controls)) == n, path
        for anchor in doc.citation_controls:
            assert anchor in doc.ids and ("#" + anchor) in doc.section_links["main"], (path, anchor)
    faq, = (node for node in pages["/trust"].schema if node["@type"] == "FAQPage")
    assert [q["url"] for q in faq["mainEntity"]] == [origin + "/trust#" + anchor for anchor in pages["/trust"].citation_controls]
    for question in faq["mainEntity"]:
        answer = question["acceptedAnswer"]
        assert question["@type"] == "Question" and question["name"] in copy["/trust"], question
        assert answer["@type"] == "Answer" and answer["text"] in copy["/trust"], answer
    tool, = (node["mainEntity"] for node in pages[agent_roi].schema if node["@type"] == "WebPage")
    assert tool["@type"] == "WebApplication" and tool["url"] == origin + agent_roi
    assert tool["name"] == pages[agent_roi].h1[0]
    assert tool["isAccessibleForFree"] is True and tool["provider"]["@id"] == origin + "/#organization"
    assert tool["description"] in pages[agent_roi].meta["description"]
    assert tool["@id"] == origin + agent_roi + "#calculator" and "calculator" in pages[agent_roi].ids
    assert {"Cost per verified task", "Setup payback", "CSV export"} <= set(tool["featureList"])
    assert "Free AI Agent ROI Calculator" in pages[agent_roi].titles[0]
    assert "the draft invoice from $2,400 to $2,600" in copy["/"]
    challenges = json.loads((Path(__file__).parent.parent / "docs/answer-challenges.json").read_text(encoding="utf-8"))
    assert len({r["question"] for r in challenges}) == len(challenges) == 24
    for row in challenges:
        assert row["key"].casefold() in copy[row["path"]].casefold(), row
    for path, facts in {
        "/margins/pricing": ("$1,950 per month ($23,400 per year)", "41 to 70 payees", "monthly price is $2,750",
                             "less than $12,000", "first twelve months", "whether the credits can be combined", "written quote"),
        "/pricing": ("Custom quote", "usage and integrations", "Onboarding is quoted separately"),
        "/integrations/highway": ("read-only access", "cannot edit"),
        "/integrations/truckstop": ("individual broker’s login", "reference brokerage"),
        "/products": ("Financial Ops uses brainOS", "Margins handles freight broker commissions"),
        research: ("20 closed weekly runs", "8.23 per 10,000 priced loads", "24,299 priced loads", "potential double payments"),
    }.items():
        for fact in facts:
            assert fact in copy[path], (path, fact)
    main = {p: doc.section_links["main"] for p, doc in pages.items()}
    featured = ("freight-brokerage", "manufacturing", "construction", "energy",
                "architecture-firms", "real-estate", "golf-courses", "auto-dealerships")
    directory_order = (*featured, "facilities", "wealth-management", "hospitality", "legal-services")
    assert set(directory_order) == {"freight-brokerage", *industries.values()}
    kits = ["/pilots/" + slug for slug in directory_order]
    assert set(kits) == pilot_pages
    assert pages["/pilots"].pilot_links == kits, "All pilot kits in industry order"
    assert pages["/pilots"].titles == [f"{len(kits)} AI Workflow Pilot Kits by Industry | brainOS"], "Pilot kit count"
    assert "rollout" in pages[agent_roi].ids and "Download CFO business case" in copy[agent_roi]
    assert {"component-checks", "document-tests"} <= pages[research].ids
    assert {"/resources/document-decisions.csv", "/resources/document-review.zip"} <= main[research]
    assert "quotes" in pages[agent_roi].ids and "Download CFO comparison" in copy[agent_roi]
    for p in ["/enterprise", *kits]:
        assert "decision-date" in pages[p].ids and "Download purchase plan" in copy[p], p
        assert "2027-03-31" in pages[p].main_date_inputs, (p, "Missing native signature date picker")
        assert agent_roi + "#quotes" in main[p] and "Technical validation" in copy[p], p
    assert {agent_roi + "#quotes", "/enterprise#decision-date"} <= main["/pricing"]
    # The five permanent examples remain reachable in HTML, before the hero rotates.
    for scene, key in {
        "construction": "construction.workflows.change-order-billing",
        "real-estate": "real-estate.workflows.property-diligence",
        "manufacturing": "manufacturing.workflows.supplier-invoice-matching",
        "dealerships": "auto-dealerships.workflows.warranty-claim-follow-up",
        "port": "page.guides.unbilled-loads",
    }.items():
        assert "decision-" + scene in pages["/"].ids and "/book?assessment=" + key in main["/"], scene
    assert {commercial_booking("/about"), commercial_booking(agent_roi)} <= main["/"]
    assert pages["/"].main_meetings.count("/book?assessment=construction.workflows.change-order-billing") >= 2
    for p, n in (("/crm", 2), ("/looking-glass", 2), ("/brain-os/use-cases", 2), ("/about", 3)):
        assert pages[p].main_meetings.count(commercial_booking(p)) >= n, p
    assert commercial_booking("/brain-os/use-cases") in main["/use-cases/freight-brokerage"]
    assert {"/resources/freight-components.csv", "/resources/freight-method.txt"} <= main[research]
    for topic, query in (("unbilled-loads", "unbilled-loads"), ("freight-commission-audit", "commission-splits")):
        path = "/guides/" + topic
        assert "excel" in pages[path].ids and {"/resources/freight-excel/formulas.txt",
            f"/resources/freight-excel/{query}.pq", "/resources/freight-review.xlsx"} <= main[path], topic
    kit_tools = {}
    for pilot in pilot_pages:
        slug = pilot.split("/")[-1]
        hub = "/use-cases/" + slug
        tool, = main[pilot] & calculators
        kit_tools[pilot] = tool
        assert "proposal" in pages[tool].ids and "Download CFO proposal (TXT)" in copy[tool], tool
        assert {agent_roi + "#quotes", pilot + "#decision-date"} <= main[tool], tool
        assert "2027-03-31" in pages[tool].main_date_inputs, tool
        guide, = main[hub] & finance_examples.keys()
        assert {pilot, tool} <= main[hub] and {pilot, guide} <= main[tool], hub
        assert tool in main[guide], guide
        assert {hub, "/pilots", agent_roi, f"/resources/pilots/{slug}.zip"} <= main[pilot], pilot
        assert {"checklist", "test-records", "quote", "approval"} <= pages[pilot].ids, pilot
        assert pilot + "#approval" in main["/enterprise"] and pilot + "#approval" in main[hub], slug
        assert {"/book?assessment=pilot." + slug, "/resources/approvals/" + slug + ".txt", agent_roi + "#rollout"} <= main[pilot], slug
        assert pilot + "#quote" in main[tool], (tool, "missing link to the industry quote brief")
        assert "Download quote brief (TXT)" in copy[pilot], pilot
        assert f"/resources/quote-briefs/{slug}-quote-brief.txt" in main[pilot], pilot
        assert copy[pilot].count("Check answer") == 4 and "0 of 6 passed" in copy[pilot], pilot
    cases = "/research/workflow-costs"
    files = {d["distribution"][0]["contentUrl"] for d in pages[cases].schema if d["@type"] == "Dataset"}
    assert len(files) == 4
    for name in ("supplier-invoice", "construction-wip", "design-fee", "warranty-recovery"):
        path = f"/resources/scenarios/{name}.csv"
        assert path in main[cases] and origin + path in files and "/tools/" + name in main[cases]
        assert cases + "#" + name in main["/tools/" + name] and name in pages[cases].ids
    for walk in walkthroughs:
        assert any(walk in main[tool] for tool in calculators), walk
        assert any(walk in main[hub] for hub in {*sector_paths, "/use-cases/freight-brokerage"}), walk
    for topic, phrase in practical_checks.items():
        path, = [p for p in pages if p.endswith("/workflows/" + topic)]
        assert "practical-check" in pages[path].ids and phrase in copy[path], (path, phrase)
    directory = pages["/compatibility"]
    # Keep the original freight bookmark while matching the Use cases order.
    anchors = ["freight", *directory_order[1:]]
    assert directory.main_options == ["", *anchors], "Compatibility filter order"
    assert directory.main_sections == [*anchors, "requirements"] and "scope" in directory.ids, "Compatibility sections"
    plans = {p for p in industry_articles if "/integrations/" in p}
    comparisons = {p for p in industry_articles if "/compare/" in p}
    assert len(plans) == len(comparisons) == 55
    for path in comparisons:
        assert "break-even-volume" in pages[path].ids and agent_roi + "#quotes" in main[path], path
        assert "Download volume review (TXT)" in copy[path], path
    exercises = {p for p in industry_articles if "pilot-decision" in pages[p].ids}
    assert len(exercises) == 81 and len({p.split("/")[-1] for p in exercises}) == 27
    for path in exercises:
        assert "Download pilot decision (TXT)" in copy[path] and "Review owner" in copy[path], path
        if path.endswith(("/field-ticket-billing", "/vendor-visit-verification")):
            assert "/pilots/" + path.split("/")[2] + "#decision-date" in main[path], path
    assert "blind-review" in pages[research].ids and "Start 16 cases" in copy[research]
    for path in ["/financial-ops", "/financial-ops/duplicate-invoices", "/workflows/carrier-invoice-audit", "/brain-os/use-cases"]:
        assert "document-finding" in pages[path].ids, path
        assert {research + "#blind-review", research + "#document-tests", "/resources/document-decisions.csv"} <= main[path], path
    for path in ["/pricing", "/products"]:
        assert "enterprise-scope" in pages[path].ids and "/book?assessment=page.enterprise" in main[path], path
        assert "$23,800.00" in copy[path] and "$29,900.00" in copy[path], path
    assert plans | comparisons <= main["/compatibility"], "Missing read-only plan or cost comparison"
    cases, failures, responses = set(), set(), set()
    for path in plans:
        matched = re.search(r"What if a user lacks permission\? (.+?) Fail the test if this happens (.+?) Expected response (.+?) Keep writes disabled", copy[path])
        assert matched, (path, "missing permission test")
        for unique, part in zip((cases, failures, responses), matched.groups()):
            assert part not in unique and len(part) >= 40, (path, part)
            unique.add(part)
    collection, = (obj for obj in directory.schema if obj["@type"] == "CollectionPage")
    groups = collection["mainEntity"]["itemListElement"]
    assert [(group["position"], group["url"]) for group in groups] == [
        (i, origin + "/compatibility#" + anchor) for i, anchor in enumerate(anchors, 1)
    ], "Compatibility industry list"
    systems = groups[0]["item"]["itemListElement"]
    assert len(systems) == 9 and all(row["name"].split(" · ")[0] in copy["/compatibility"] for row in systems)
    for group, slug in zip(groups[1:], directory_order[1:]):
        assert {row["url"] for row in group["item"]["itemListElement"]} == {
            origin + path for path in plans if path.startswith(f"/use-cases/{slug}/")
        }, slug
    for phrase in ("In development", "Read and write", "Write, per user", "Proposed read-only tests",
                   "Internal use", "Finance illustrations", "September 22, 2026", "written quote"):
        assert phrase in copy["/compatibility"], phrase
    for path, record in walkthroughs.items():
        assert record in copy[path] and "transcript" in pages[path].ids, path
        assert {path + "-1.webp", path + "-2.webp", path + "/transcript", "/demos", commercial_booking(path)} <= pages[path].section_links["main"], path
    for alternate, original in (
        ("/guides/unbilled-loads", "/use-cases/freight-brokerage"),
        ("/guides/mcleod-order-entry", "/brain-os/technical"),
        ("/case-studies", "/brain-os/use-cases"),
        ("/margins/pricing", "/margins/proof"),
        ("/use-cases/freight-brokerage", "/about"),
        ("/compare", "/pricing"),
        (research, "/brain-os/use-cases"),
    ):
        assert original in {urlsplit(url).path for url in pages[alternate].section_links["main"]}, (alternate, original)
    for path, facts in companion_answers.items():
        for fact in facts:
            assert fact in copy[path], (path, "companion answer", fact)
    assert "stops every write" not in copy["/brain-os/technical"].casefold()
    for path in ("/pricing", "/products"):
        assert "Based on usage and integrations" in copy[path] and "Workflow apps and onboarding are separate" in copy[path]
        assert "each credit in the written quote" in copy[path]
    for path, targets in next_steps.items():
        missing = targets - pages[path].section_links["main"]
        assert not missing, (path, "missing related reading", missing)
    for path, doc in pages.items():
        booking = commercial_booking(path)
        if booking == "/book":
            continue
        assert doc.booking_links == [booking] and booking in doc.section_links["footer"], path
        assert booking in main[path] and "/book" not in main[path], (path, "lost booking context")
    for path, key in (("/use-cases/architecture-firms", "rfq-review"), ("/financial-ops", "location-close"),
                      ("/enterprise", "wholesale-match")):
        assert key in pages[path].ids and {"/resources/scopes/" + key + ".txt",
            "/book?assessment=evaluation." + key} <= main[path], (path, "first-year scope")
    for path, anchor in (("/brain-os/use-cases", "dispatch-check"), ("/use-cases/freight-brokerage", "tms-test"),
                         ("/use-cases/construction", "change-order-check"), ("/tools/supplier-invoice", "receipt-check")):
        assert anchor in pages[path].ids and "/resources/workflow-scorecard.txt" in main[path], path
    for path in ("/pricing", "/enterprise"):
        assert "/resources/first-90-days.txt" in main[path] and "90 days" in copy[path], path
    for path in ("/brain-os/use-cases", "/case-studies", "/guides/freight-commission-audit", "/margins",
                 "/margins/proof", "/margins/pricing", "/workflows/commission-reconciliation", research):
        assert "$5,491" in copy[path] and "potential duplicate payments" in copy[path].lower(), path
        assert ("#payroll" if path == research else research + "#payroll") in main[path], path
        assert not re.search(r"would have paid twice|duplicate pay blocked|preventing about \$5,491", copy[path], re.I), path
    for product in ("brain-os", "financial-ops", "crm", "looking-glass"):
        assert "/book?assessment=quote." + product in main["/pricing"] & main["/products"], product
    headings = {}
    for path, doc in pages.items():
        heading, = doc.h1
        key = " ".join(heading.casefold().split())
        assert key and key not in headings, (path, "empty or repeated main heading", headings.get(key))
        headings[key] = path
    assert "Explore all industries" in copy["/"]
    assert "We build brainOS" in copy["/"] and "founded Endurance AI Labs with Sid" in copy["/"]
    assert {"dispatch", "payroll", "cite"} <= pages[research].ids
    assert {planning, research, "/margins/proof"} <= pages["/"].section_links["main"]
    assert "first brainOS draft proposed 16" in copy["/brain-os/use-cases"]
    assert "repeat test, brainOS proposed 14" in copy["/brain-os/use-cases"]
    assert "/workflows/proof-of-delivery" in pages["/brain-os/use-cases"].section_links["main"]
    assert research + "#payroll" in pages["/guides/freight-commission-audit"].section_links["main"]
    assert "/guides/freight-commission-audit#worksheet" in pages[research].section_links["main"]
    assert "duplicate-loads-chart" in pages[research].ids
    assert "20 ÷ 24,299 × 10,000 = 8.23" in copy[research]
    for suffix in ("png", "txt"):
        assert "/resources/freight-duplicate-loads." + suffix in pages[research].section_links["main"]
    for guide, values in {
        "unbilled-loads": ("Excel preview", "G12", "$2,600", "Review full draft"),
        "freight-commission-audit": ("Excel preview", "BR01", "BR02", "20% = $650", "+$50"),
        "mcleod-order-entry": ("Teams draft", "10:30 a.m.", "Before approval", "After approval"),
    }.items():
        assert all(value in copy["/guides/" + guide] for value in values), guide
    cited = set()
    for path in industry_articles | calculators | finance_examples.keys() | {p for p in pages if p.startswith(("/guides/", "/workflows/", "/compare/", "/integrations/"))}:
        doc = pages[path]
        article, = (item for item in doc.schema if item["@type"] == "Article")
        external = references.intersection(article["citation"])
        assert external and external <= doc.section_links["main"], (path, "missing visible industry reference")
        cited.update(external)
    assert cited == references, ("unused references", references - cited)
    pod = "/workflows/proof-of-delivery"
    assert "pod-software" in pages[pod].ids and all(v in copy[pod] for v in ("Shipwell", "ReadyTMS", "LoadStop")), pod
    assert "tests" in pages[research].ids
    freight_hub = "/use-cases/freight-brokerage"
    assert {"provider-workflows", "shipment-941"} <= pages[freight_hub].ids
    assert "provider-study" in pages[research].ids
    decisions = {
        "commissions": "/workflows/commission-reconciliation",
        "billing": "/guides/unbilled-loads",
        "invoices": "/workflows/carrier-invoice-audit",
        "delivery": pod,
        "dispatch": "/guides/mcleod-order-entry",
    }
    for topic, route in decisions.items():
        assert {"freight-test", "provider-review"} <= pages[route].ids
        assert all(term in copy[route] for term in ("Freight broker", "3PL operator", "4PL coordinator", "Case 1 of 8")), topic
        assert route + "#freight-test" in main[freight_hub] & main[research]
        assert {research + "#provider-study", freight_hub + "#provider-workflows",
                "/resources/freight-decisions/" + topic + ".csv", commercial_booking(route)} <= main[route], route
    assert "commission-budget" in pages[decisions["commissions"]].ids
    assert "Load two provider books" in copy["/guides/freight-commission-audit"]
    for replay in (pod, "/guides/mcleod-order-entry", "/guides/unbilled-loads", "/guides/freight-commission-audit"):
        assert "replay" in pages[replay].ids and replay + "#replay" in main[research], replay
        assert {research + "#tests", "/resources/freight-tests/results.csv"} <= main[replay], replay
    assert "CheckPoint" in copy["/compare/margins-vs-tms"] and "Netray" in copy[agent_roi]
    assert "prior-runs" in pages["/guides/freight-commission-audit"].ids
    assert "first-year-cost" in pages["/products"].ids
    assert "quote" in pages["/pricing"].ids and "/pilots" in main["/pricing"]
    assert "60 earners" in copy["/margins/pricing"] and "$33,000" in copy["/margins/pricing"]
    assert "$240 to review" in copy["/tools/supplier-invoice"] and "total $800" in copy["/tools/design-fee"]
    for phrase in ["25.1% of all 375 recorded changes", "9.6% of the 94 new orders", "8.23", "exposure per duplicate load was $274.55", "1.56", "partial day", "605 exceptions", "38,015 audit lines"]:
        assert phrase in copy[research], (research, phrase)
    assert "38,015 audit lines" in copy["/margins/proof"] and "605 exceptions" in copy["/margins/proof"]
    assert "nine of those orders" in copy["/brain-os/use-cases"] and "375 changes" in copy["/brain-os/use-cases"]
    for phrase in ["separate confirmation call", "draft-first instruction", "does not block", "nine weeks", "two to three days"]:
        assert phrase in copy["/trust"], ("trust center", phrase)
    assert checklist in pages["/trust"].section_links["main"]
    tools = [kit_tools[kit] for kit in kits]
    assert set(tools) == calculators
    directory_tools = [agent_roi, *tools]
    assert pages["/tools"].calculator_links == directory_tools, "All calculators in industry order"
    assert full_workbook in main["/tools"] and featured_workbook not in main["/tools"]
    assert f"Download {len(tools)} Excel worksheets" in copy["/tools"]
    for path in calculators:
        workbook = featured_workbook if path in tools[:len(featured)] else full_workbook
        assert {workbook, commercial_booking(path), "/tools"} <= main[path], path
        assert f"Open the {calculator_examples[path][0]} tab" in copy[path], path
        assert "Fictional example" in copy[path] and "Calculated in this tab" in copy[path]
        assert "Original example" in copy[path] and "Before you act" in copy[path]
    assert finance_examples.keys() <= pages["/financial-ops"].section_links["main"]
    for target, facts in finance_examples.items():
        assert {"/trust", "/products", "/pricing", commercial_booking(target), "/financial-ops"} <= pages[target].section_links["main"]
        for fact in (*facts, "Fictional example", "Separate scenario", "Review owner", "read-only"):
            assert fact in copy[target], (target, fact)
    for path in ("/crm", "/looking-glass"):
        assert "example" in pages[path].ids and path + "#example" in pages["/products"].section_links["main"]
        assert {"/products", commercial_booking(path)} <= pages[path].section_links["main"]
    product_list, = (o for o in pages["/products"].schema if o["@type"] == "CollectionPage")
    expected_urls = {origin + url for url in ("/brain-os", "/margins", "/financial-ops", "/crm", "/looking-glass")}
    assert {o["url"] for o in product_list["mainEntity"]["itemListElement"]} == expected_urls
    assert len(product_list["mainEntity"]["itemListElement"]) == len(expected_urls)
    assert {"workspace", "answers", "knowledge", "workflows"} <= pages["/brain-os"].ids
    assert "Service agreement.pdf" in copy["/brain-os"]
    for path in ("/", "/brain-os", "/about", "/pricing", "/products", "/demos"):
        assert not re.search(r"\bBrain\b", copy[path], re.I), (path, "legacy Brain branding")
    assert "/values" in main["/about"]
    for path, details in {
        "/about": ("ask what we missed", "help the analyst ask the broker", "the team can do the work without us"),
        "/values": ("first principles", "heart of a servant", "never give up"),
    }.items():
        for value in ("Be less dumb", "Be of service", "Get the job done", *details):
            assert value in copy[path], (path, value)
    for target in ("/products", "/pricing"):
        assert "$1,250" not in copy[target]
        assert {"/crm", "/looking-glass"} <= pages[target].section_links["main"]
        for fact in ("Financial Ops", "brainOS", "Margins", "Endurance CRM", "Looking Glass", "$1,950", "TMS", "quote"):
            assert fact in copy[target], (target, fact)
    for fact in ("third live run", "$9,500", "$12,000", "written quote", "whether the credits can be combined"):
        assert fact in copy["/products"], fact
    directory = pages["/use-cases"]
    hubs = ["/use-cases/" + slug for slug in directory_order]
    for section in ("workflows", "compare"):
        listing = pages["/" + section]
        targets = [hub + "#" + section for hub in hubs]
        assert listing.main_sections == [*directory_order, "scope"], (section, "Industry order")
        assert [link for link in listing.industry_links if link not in industry_articles] == targets
        assert all(section in pages[hub].ids for hub in hubs), (section, "Industry targets")
        collection, = (item for item in listing.schema if item["@type"] == "CollectionPage")
        groups = collection["mainEntity"]["itemListElement"]
        assert [(g["position"], g["url"]) for g in groups] == [
            (i, origin + href) for i, href in enumerate(targets, 1)
        ], (section, "Industry list")
        guide_paths = set()
        for hub, group in zip(hubs, groups):
            prefix = ("" if hub == hubs[0] else hub) + "/" + section + "/"
            guides = {p for p in pages if p.startswith(prefix)}
            guide_paths.update(guides)
            entries = group["item"]["itemListElement"]
            assert len(guides) == len(entries) == 5 and guides <= main["/" + section], (hub, section, "Guide links")
            assert {row["url"] for row in entries} == {origin + p for p in guides}, (hub, section, "Guide collection")
        assert main["/" + section] & industry_articles == guide_paths & industry_articles, (section, "Unexpected guide")
    connections = pages["/integrations"]
    assert connections.industry_links == [hub + "#integrations" for hub in hubs], "Integration industry order"
    assert all("integrations" in pages[hub].ids for hub in hubs), "Industry integration targets"
    logos = connections.software_logos
    assert len(logos) == len(set(logos)) and f"Show all {len(logos)} tools" in copy["/integrations"]
    assert {"/assets/integrations/" + name for name in (
        "microsoft-teams.svg", "slack.svg", "salesforce.svg", "quickbooks.png", "mcleod.webp",
        "google-drive.svg", "procore.png", "sap.svg", "netsuite.svg",
    )} <= set(logos), "Missing software logos"
    assert all((Path(__file__).parent.parent / "public" / logo.lstrip("/")).is_file() for logo in logos)
    for path, doc in pages.items():
        if path != "/logistics/new/":
            assert doc.footer_guides == hubs[:len(featured)], (path, "Industry guides footer", doc.footer_guides)
    assert [href for href in directory.industry_links if href in hubs] == hubs, "All industry guides in order"
    assert {"industries", "logistics", *directory_order[1:]} <= directory.ids, "Industry bookmarks"
    assert f"Explore {len(hubs)} industries" in copy["/use-cases"], "Industry count"
    assert len(directory.demos) == len(hubs) <= len(directory.walkthroughs), "Industry demo and booking links"
    for path, links in (("/use-cases", hubs), ("/pilots", kits), ("/tools", directory_tools)):
        collection, = (item for item in pages[path].schema if item["@type"] == "CollectionPage")
        items = collection["mainEntity"]["itemListElement"]
        assert [(item["position"], item["url"]) for item in items] == [
            (position, origin + link) for position, link in enumerate(links, 1)
        ], (path, "Complete industry list")
    for hub, paths in sector_paths.items():
        collection, = (item for item in pages[hub].schema if item["@type"] == "CollectionPage")
        items = collection["mainEntity"]["itemListElement"]
        assert len(items) == len(paths) and {item["url"] for item in items} == {origin + path for path in paths}, hub
        assert paths <= pages[hub].section_links["main"], (hub, "incomplete industry directory")
        for path in paths:
            doc = pages[path]
            group, topic = path.split("/")[-2:]
            related = {f"{hub}/{section}/{topic}" for section in industry_sections} - {path}
            target = "/book?assessment=" + ".".join(path.split("/")[2:])
            assert related | {hub, "/pricing", target} <= doc.section_links["main"], (path, "related links")
            assert doc.booking_links == [target] and target in doc.section_links["footer"], (path, "guide booking context")
            assert len(doc.walkthroughs) == 1 and len(next(iter(doc.walkthroughs))) <= 100, path
            other_topics = {p for p in paths if f"/{group}/" in p and p != path}
            assert other_topics & main[path], (path, "missing contextual link to a different task")
            source = "/workflows" if group == "workflows" else "/compatibility"
            assert path in main[source], (path, "no direct directory link", source)
            assert "Workflow apps and onboarding are separate" in copy[path], (path, "quote scope")
            assert "By Endurance AI Labs" in copy[path] and "brainOS" in copy[path], (path, "attribution")
            assert "fictional" in copy[path].lower(), (path, "label the example")
            assert any("dateCreated" in a or "datePublished" in a for a in doc.schema if a["@type"] == "Article"), path
            if group == "workflows":
                assert "Initial result" in copy[path] and "Revised result" in copy[path], path
            if group == "integrations":
                assert "permissions" in doc.ids and "Who should review" in copy[path] and "user lacks permission" in copy[path]
                assert "incorrect matches and outdated records" in copy[path] and "Use read-only access" in copy[path]
                assert "Proposed pilot" in copy[path] and "Keep writes disabled" in copy[path], path
                assert all(label in copy[path] for label in ("Source fields", "Related fields", "Expected result")), path
            if group == "compare":
                assert f"{hub}/workflows/{topic}#scenario" in doc.section_links["main"], path
                assert "Setup plus 12 months of fees and staff time" in copy[path], path
                assert "Fictional cost example" in copy[path] and "Staff time and cost" in copy[path] and "costs" in doc.ids, path
                assert "payback" in doc.ids and "Consider a brainOS pilot when" in copy[path], path
                assert doc.citation_controls == ["worked-return"] and "worked-return" in doc.ids, path
                assert "#worked-return" in doc.section_links["main"], path
                for term in ("Worked example", "First-year ROI is", "Savings are not guaranteed", "Setup payback ·"):
                    assert term in copy[path], (path, term)
                for term in ("Break-even fee", "Setup payback", "First-year ROI", "Staff cost range", "conservative", "optimistic"):
                    assert term in copy[path], (path, term)
    assert "Workflow apps and onboarding are separate" in copy["/pricing"]
    assert "In build, autumn 2026" in copy["/brain-os/technical"] and "a synced copy" in copy["/brain-os/technical"]
    failures = []
    for row in questions:
        path = row["path"]
        expected = row["evidence"].split("|")
        assert len(expected) >= 2 and all(expected) and path in pages, row["id"]
        missing = [s for s in expected if s.casefold() not in copy[path].casefold()]
        if missing:
            failures.append((row["id"], path, missing))
        row["tested_url"] = options.base.rstrip("/") + path if options.base else path
        row["source_check"] = "Missing " + ", ".join(missing) if missing else "Passed"
    if options.answer_report:
        with options.answer_report.open("w", newline="", encoding="utf-8") as stream:
            report = csv.DictWriter(stream, fieldnames=list(questions[0]))
            report.writeheader()
            report.writerows(questions)
    assert not failures, ("Missing evidence for buyer questions", failures)

    # Check claims across pages as well as the evidence for each individual answer.
    # A number appearing elsewhere on the page cannot satisfy a different price band.
    def claim_amounts(path, pattern):
        match = re.search(pattern, copy[path], re.I)
        assert match, (path, "Check claim", pattern)
        return tuple(int(amount.replace(",", "")) for amount in match.groups())


    monthly, annual = claim_amounts("/margins/pricing", r"25 to 40 \$([\d,]+) \$([\d,]+)")
    assert monthly == 1950 and monthly * 12 == annual, (monthly, annual)
    assert f"${monthly:,} a month 25 to 40" in copy["/pricing"]
    for path in ("/compare/margins-vs-spreadsheets", "/compare/margins-vs-tms"):
        terms = claim_amounts(path, r"\$([\d,]+) a month for 25 to 40 weekly payees, plus \$([\d,]+) implementation")
        assert terms == (1950, 9500), (path, terms)
    assert "about $792 per month" in copy["/margins/pricing"]
    assert "Implementation costs $9,500 at signature" in copy["/margins/pricing"]
    for path in ("/margins/proof", "/guides/freight-commission-audit"):
        results = claim_amounts(path, r"([\d,]+) loads across (\d+) closed weekly pay runs.{0,90}?stopped (\d+) duplicate loads.{0,60}?\$([\d,]+)")
        assert results == (24299, 20, 20, 5491), (path, results)
    for path in ("/brain-os/use-cases", "/use-cases/freight-brokerage", "/guides/mcleod-order-entry"):
        assert re.search(r"five people created 94 orders.{0,190}voided nine", copy[path], re.I), (path, "dispatch scope")
    architecture = copy["/brain-os/technical"]
    for slug, name, access, following in [
        ("mcleod", "McLeod, the transportation management system", "Read and write", "Microsoft Teams"),
        ("microsoft-teams", "Microsoft Teams", "Read and write", "Microsoft 365 mail"),
        ("microsoft-365", "Microsoft 365 mail", "Read and write", "Twilio"),
        ("truckstop", "Truckstop", "Write, per user", "Highway"),
        ("highway", "Highway", "Read", "Federal Motor Carrier Safety Administration"),
    ]:
        assert re.search(re.escape(name) + r" .{1,240}? " + re.escape(access + " " + following), architecture), (slug, "guide access")
        assert f"Access {access} Scope One brokerage" in copy["/integrations/" + slug], (slug, "directory access")
    assert "DAT (in development, not shipped), Samsara, QuickBooks" in architecture
    assert "did not connect them" in copy["/brain-os"]
    assert "Product demo with sample data" in architecture
    invoice, rate, disputed, lumper, approved, held = claim_amounts("/brain-os/technical",
        r"Carrier B · INV-0001 · \$([\d,]+).{1,40}Rate confirmation \$([\d,]+).{1,75}Detention \$(\d+) · lumper \$(\d+).{1,180}Approved amount \$([\d,]+).{1,80}Disputed \$(\d+)")
    assert rate + lumper == approved and invoice - approved == disputed == held, "Invoice breakdown does not reconcile"


# Score the words buyers can read. JSON-LD, scripts and global navigation do
# not count as evidence. Search engine mentions and citations are a separate test.
questions_path = Path(__file__).resolve().parents[1] / "docs/answer-evidence.csv"
with questions_path.open(encoding="utf-8", newline="") as stream:
    questions = list(csv.DictReader(stream))
industry_sections = ("workflows", "integrations", "compare")
industries = {
    "CN": "construction", "MF": "manufacturing", "RE": "real-estate", "AD": "auto-dealerships",
    "AR": "architecture-firms", "EN": "energy", "FM": "facilities", "GC": "golf-courses",
    "WM": "wealth-management", "HO": "hospitality", "LS": "legal-services",
}
assert [row["id"] for row in questions] == [f"{prefix}{i:02}" for prefix in ["", *industries] for i in range(1, 41)]
sector_paths = {}
for prefix, industry in industries.items():
    hub = "/use-cases/" + industry
    paths = {row["path"] for row in questions if row["id"].startswith(prefix)}
    topics = {path.split("/")[-1] for path in paths}
    assert len(topics) == 5 and paths == {f"{hub}/{group}/{topic}" for group in industry_sections for topic in topics}, hub
    sector_paths[hub] = paths
industry_articles = set.union(*sector_paths.values())
industry_pages = industry_articles | sector_paths.keys()
pilot_pages = {"/pilots/" + hub.split("/")[-1] for hub in (*sector_paths, "/use-cases/freight-brokerage")}
additions.update({"/pilots", *pilot_pages})
if options.questions:
    with options.questions.open(encoding="utf-8-sig", newline="") as stream:
        prompts = list(csv.DictReader(stream))
    # The original freight-only bank is still usable. Run every evidence check
    # even when building a tracker for that subset.
    assert len(prompts) in (40, len(questions))
    # The original question bank points to the retired standalone pricing page.
    for row in prompts:
        if row["id"] == "32" and row["path"] == "/brain/pricing":
            row["path"] = "/pricing"
    assert [(r["id"], r["path"]) for r in prompts] == [(r["id"], r["path"]) for r in questions[:len(prompts)]]
    assert len({row["question"] for row in prompts}) == len(prompts)
    for row, prompt in zip(questions, prompts):
        row["industry"] = prompt.get("industry") or "Freight brokerage"
        for key in ("group", "question", "expected"):
            assert prompt[key].strip(), (row["id"], key)
            row[key] = prompt[key]

if options.built_only:
    # The same HTML that ships to staging, without a server or a network call.
    build = Path(__file__).resolve().parents[1] / ".next/server/app"
    xml = ElementTree.parse(build / "sitemap.xml.body").getroot()
    read_dates(xml)
    check_text_sitemap((build / "sitemap.txt.body").read_bytes(), [entry.findtext("{*}loc") for entry in xml])
    required = {row["path"] for row in questions} | {"/brain-os", "/use-cases", "/pricing", "/values"} | sector_paths.keys() | additions | companion_answers.keys() | next_steps.keys()
    documents = {}
    required.update(release_days.keys() - {"/book"})
    for path in required:
        filename = "index.html" if path == "/" else path.lstrip("/") + ".html"
        assert ".." not in filename and not filename.startswith("/")
        documents[path] = Document((build / filename).read_text(encoding="utf-8"))
    check_evidence(documents)
    print(f"Verified {len(questions)} answer sources and cross-page claims in the static build.")
    raise SystemExit(0)

consolidated = {"/brain": "/brain-os", "/brain/pricing": "/pricing"}
rules, urls = read_sitemap(options.base, options.preview)
if options.compare_live:
    _, live_urls = read_sitemap(origin)
    missing = set(live_urls) - set(urls)
    assert missing <= {origin + old for old in consolidated}, ("Live URLs missing from the release sitemap", sorted(missing))
    for old, new in consolidated.items():
        if origin + old in missing:
            assert urljoin(options.base, fetch(old, 308)[0]["Location"]) == urljoin(options.base, new)
    print(f"Retained {len(live_urls) - len(missing)} live URLs, redirected {len(missing)} and added {len(set(urls) - set(live_urls))}.")
for agent in agents:
    assert rules.can_fetch(agent, origin + planning_data), (agent, "planning data blocked")
    for private in ("/admin/", "/mission/example"):
        assert not rules.can_fetch(agent, origin + private), (agent, private)
if options.sitemap_only:
    print(f"Passed XML and text sitemap delivery and crawl rules for {len(urls)} URLs at {options.base}.")
    raise SystemExit(0)

priorities = (Path(__file__).resolve().parents[1] / "docs/indexing-priorities.txt").read_text().splitlines()
assert priorities and len(priorities) == len(set(priorities)), "Missing or duplicate inspection priorities"
assert set(priorities) <= set(urls), ("Priority URLs missing from sitemap", set(priorities) - set(urls))
paths = {urlsplit(url).path for url in urls}
guides = {"/guides/unbilled-loads", "/guides/mcleod-order-entry", "/guides/freight-commission-audit"}
assert guides | {"/guides"} <= paths
brain_os = {"/brain-os", "/brain-os/technical", "/brain-os/use-cases"}
assert not paths.intersection(consolidated)
assert brain_os | {"/", "/about", "/values", "/margins",
                   "/margins/pricing", "/margins/proof", "/logistics/new/",
                   "/use-cases/freight-brokerage", "/demos", "/pricing", "/book"} <= paths
assert not paths.intersection({"/logistics", "/investments", "/system", "/admin", "/mission"})
assert industry_pages <= paths, ("Missing industry pages", industry_pages - paths)
assert additions <= paths, ("Missing tools, research or buyer resources", additions - paths)
pages, images, titles, descriptions = {}, set(), set(), set()


def read_page(url):
    path = urlsplit(url).path
    headers, raw = fetch(path)
    if path not in ("/", "/logistics/new/"):
        location = fetch(path + "/?utm_source=check", 308)[0]["Location"]
        assert urljoin(options.base, location) == urljoin(options.base, path + "?utm_source=check"), (path, location)
    return url, path, headers, Document(raw.decode())


# Limit concurrent requests to the selected host. Process the results in
# sitemap order so duplicate titles and broken links are reproducible.
with ThreadPoolExecutor(max_workers=6) as workers:
    documents = workers.map(read_page, urls)
for url, path, headers, doc in documents:
    blocked = "noindex" in headers.get("X-Robots-Tag", "").lower()
    assert blocked == options.preview, (path, "unexpected X-Robots-Tag")
    pages[path] = doc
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
    assert not doc.links.intersection(consolidated), (path, "retired product link")
    for section in ("header", "footer"):
        assert {"/brain-os", "/margins", "/financial-ops", "/crm", "/looking-glass", "/use-cases", "/pricing", "/#belief", "/values"} <= doc.section_links[section], (path, section)
    # A footer link alone can mask a missing or misdirected primary CTA.
    booking = "#booking" if path == "/book" else commercial_booking(path)
    if path in industry_articles:
        booking = "/book?assessment=" + ".".join(path.split("/")[2:])
    elif path in pilot_pages:
        booking = "/book?assessment=pilot." + path.split("/")[-1]
    elif path in sector_paths:
        booking, = doc.booking_links
        assert booking.startswith("/book?assessment=" + path.split("/")[-1] + ".workflows."), path
        assert booking in doc.section_links["main"] and booking in doc.section_links["footer"], path
    assert doc.booking_links == [booking], (path, "booking CTA", doc.booking_links)
    assert doc.meta["og:title"] == doc.meta["twitter:title"] == doc.titles, path
    assert doc.meta["og:description"] == doc.meta["twitter:description"] == [description], path
    image, = doc.meta["og:image"]
    assert image.startswith(origin + "/") and doc.meta["twitter:image"] == [image], path
    images.add(urlsplit(image).path)

booking_page = pages["/book"]
assert booking_page.form_methods == ["post"], "Booking details must never appear in a GET URL"
assert booking_page.required == {"name", "company", "email", "title", "industry", "message"}, booking_page.required
assert "mailto:hello@endurancelabs.ai" in booking_page.section_links["main"]
for path in ("/pricing", "/demos", "/case-studies", "/use-cases", "/use-cases/freight-brokerage"):
    assert commercial_booking(path) in pages[path].section_links["main"], (path, "missing in-page booking path")

for image in images:
    assert fetch(image)[0].get_content_type().startswith("image/"), image
for path, doc in pages.items():
    for href in doc.links:
        target = urlsplit(urljoin(origin + path, href))
        if target.netloc == urlsplit(origin).netloc and target.path in pages and target.fragment:
            assert target.fragment in pages[target.path].ids, (path, href)

# A fragment link to an industry or a hidden menu alone must not replace
# the direct links from the indexed pages and between the brainOS pages.
for path in brain_os | {"/", "/values"}:
    missing = brain_os - {path} - pages[path].links
    assert not missing, (path, "missing direct brainOS links", missing)
for path in ("/", "/values"):
    assert "/brain-os" in pages[path].section_links["footer"], path
console = pages["/brain-os"]
assert "brainOS" in console.h1[0], console.h1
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
check_evidence(pages)
if options.corpus:
    corpus = {p: [doc.h1[0], " ".join(" ".join(doc.copy).split())]
              for p, doc in pages.items() if p != "/logistics/new/"}
    options.corpus.write_text(json.dumps(corpus, ensure_ascii=False), encoding="utf-8")

# Every use case is at most two clicks from home, including industries outside
# the footer. Only unlisted pilot kits and calculators can take a third click.
via_directory = pilot_pages - set(pages["/pilots"].pilot_links)
via_directory.update(calculators - set(pages["/tools"].calculator_links))


def within_reach(path):
    return distance[path] <= (3 if path in via_directory else 2)


unreached = {url for url in priorities if not within_reach(urlsplit(url).path)}
assert not unreached, ("Priority URLs beyond expected link depth", unreached)
for path in industry_pages | additions:
    assert within_reach(path), (path, "industry discovery")

directories = {"/workflows", "/integrations", "/compare"}
resources = set()
for directory in directories:
    children = {p for p in paths if p.startswith(directory + "/")}
    assert len(children) >= 5 and directory in pages["/"].links
    assert children <= pages[directory].section_links["main"]
    collection, = (o for o in pages[directory].schema if o["@type"] == "CollectionPage")
    entries = collection["mainEntity"]["itemListElement"]
    if directory in ("/workflows", "/compare"):
        entries = entries[0]["item"]["itemListElement"]  # Freight routes belong to the first industry.
    assert {x["url"] for x in entries} == {origin + p for p in children}
    for child in children:
        assert distance[child] <= 2 and directory in pages[child].section_links["main"]
        assert commercial_booking(child) in pages[child].section_links["main"]
        assert ("/margins/pricing" if "margins-" in child or "commission-" in child else "/pricing") in pages[child].section_links["main"]
    resources.update(children)
assert resources <= {row["path"] for row in questions}
resources.update(industry_articles)
resources.update(calculators)
resources.update(finance_examples)
planning_dataset, = (obj for obj in pages[planning].schema if obj["@type"] == "Dataset")
assert planning_dataset["distribution"][0]["contentUrl"] == origin + planning_data
assert planning_dataset["name"] == pages[planning].h1[0]

# The fictional exercises must reproduce the visible decisions independently
# of the customer observations. Reject HTML fallback pages at download URLs.
def practice_rows(name):
    headers, content = fetch("/resources/" + name + ".csv")
    assert headers.get_content_type() == "text/csv", name
    return list(csv.DictReader(StringIO(content.decode("utf-8-sig"))))


crates = practice_rows("open-deck-packing-list")
pieces = {r["fictional_piece_id"]: r for r in crates}
assert len(crates) == 4 and set(pieces) == set("ABCD")
assert int(pieces["D"]["height_in"]) > int(pieces["B"]["height_in"])
for draft in ("ABCB", "ABCD"):
    assert [sum(int(pieces[k]["weight_lb"]) for k in truck) for truck in (draft[:2], draft[2:])] == [3000, 4000]
loads = practice_rows("missing-pod-report")
assert len(loads) == 3 and all(load["status"] == "Delivered" for load in loads)
for day, expected in enumerate([["812"], ["812", "813"]]):
    assert [load["fictional_load_id"] for load in loads
            if load["pod_on_file"] == "No" and int(load["days_since_delivery_on_monday"]) + day > 3] == expected

headers, data = fetch(planning_data)
assert headers.get_content_type() == "text/csv" and "attachment" in headers.get("Content-Disposition", "")
records = list(csv.reader(StringIO(data.decode("utf-8-sig"))))
assert len(records) == 6 and all(len(row) == 8 for row in records)
assert [row[2] for row in records[1:]] == ["Planner’s count", "First AI draft", "Repeat AI draft", "Messages sent", "Messages answered"]
assert [int(row[3]) for row in records[1:]] == [14, 16, 14, 32, 32]
for row in records[1:]:
    trucks = row[4] == "trucks"
    assert row[4] in {"trucks", "messages"} and row[6]
    assert row[5] == (str(abs(int(row[3]) - 14)) if trucks else "")
    assert row[7] == origin + planning + ("#truck-count" if trucks else "#responses")
assert table_path in pages[research].section_links["main"]
dataset, = (item for item in pages[research].schema if item["@type"] == "Dataset")
assert dataset["distribution"][0]["contentUrl"] == origin + table_path
assert dataset["image"] == origin + "/resources/freight-duplicate-loads.png"
for extension, mime in (("png", "image/png"), ("txt", "text/plain")):
    asset = "/resources/freight-duplicate-loads." + extension
    headers, body = fetch(asset)
    assert headers.get_content_type() == mime and body == (Path(__file__).resolve().parents[1] / "public" / asset[1:]).read_bytes(), asset
headers, data = fetch(table_path)
assert headers.get_content_type() == "text/csv"
records = list(csv.DictReader(StringIO(data.decode("utf-8-sig"))))
evidence = [(94, 375, 100), (9, 94, 100), (116, 375, 100), (20, 24299, 10000), (5491, 20, 1),
            (38015, 24299, 1), (605, 20, 1), (4015094, 24299, 1), (35, 12, 1),
            (198 + 225 + 209 + 335 - (48 + 113 + 180 + 259), 48 + 113 + 180 + 259, 100)]
assert len(records) == len(evidence) == len(set(row["Calculation link"] for row in records))
assert dataset["variableMeasured"] == [row["Measure"] for row in records]
for row, expected in zip(records, evidence):
    link = row["Calculation link"]
    assert link.startswith(origin + research + "#") and urlsplit(link).fragment in pages[research].ids, link
    assert row["Method"] and row["Limitation"]
    n, d, factor = (int(row[k]) for k in ("Numerator", "Denominator", "Multiplier"))
    assert (n, d, factor) == expected and row["Result"] == f"{n / d * factor:.{1 if factor == 100 else 2}f}", row
    assert row["Source"].startswith(origin + "/") and row["Source"][len(origin):] in pages[research].links
buyer_review = fetch(checklist)[1].decode()
assert all(phrase in buyer_review for phrase in ("Pilot decision", "Failure recovery", "Cost per verified task", origin + agent_roi))
for pilot in sorted(pilot_pages):
    kit = "/resources" + pilot + ".zip"
    assert fetch(kit)[1] == (Path(__file__).parent.parent / "public" / kit.lstrip("/")).read_bytes(), kit
files = ["document-review.zip", "document-decisions.csv", "first-90-days.txt", "workflow-scorecard.txt", "scopes/rfq-review.txt",
         "scopes/location-close.txt", "scopes/wholesale-match.txt", "freight-excel/unbilled-loads.pq", "freight-excel/commission-splits.pq",
         "freight-excel/formulas.txt", "freight-components.csv", "freight-method.txt"]
files.extend("approvals/" + pilot.split("/")[-1] + ".txt" for pilot in sorted(pilot_pages))
for name in files:
    payload = fetch("/resources/" + name)[1]
    assert payload == (Path(__file__).resolve().parents[1] / "public/resources" / name).read_bytes(), name
    if name == "freight-components.csv":
        outcomes = list(csv.DictReader(StringIO(payload.decode("utf-8-sig"))))
        assert len(outcomes) == len({(r["Component"], r["Fictional test case"]) for r in outcomes}) == 29
        assert all(r["Expected outcome"] and r["Expected outcome"] == r["Observed outcome"] for r in outcomes)
for name in ("commissions.csv", "billing.csv", "invoices.csv", "delivery.csv",
             "dispatch.csv", "answers.csv", "method.txt"):
    asset = "resources/freight-decisions/" + name
    assert "/" + asset in pages[research].links
    headers, content = fetch("/" + asset)
    assert headers.get_content_type() != "text/html"
    assert content == (Path(__file__).resolve().parents[1] / "public" / asset).read_bytes(), asset
print(f"Verified {len(files) + 7} freight and purchasing files, including 29 controlled outcomes and 40 logistics cases")
review_file = "/resources/research-review.zip"
published_pack = fetch(review_file)[1]
assert published_pack == (Path(__file__).parent.parent / "public" / review_file.lstrip("/")).read_bytes()
with ZipFile(BytesIO(published_pack)) as pack:
    assert pack.testzip() is None
    assert pack.read("observations/freight.csv") == fetch(research + "/observations.csv")[1]
    for pilot in pilot_pages:
        slug = pilot.split("/")[-1]
        with ZipFile(Path(__file__).parent.parent / "public/resources/pilots" / (slug + ".zip")) as kit:
            for name in ("01-records.csv", "02-answer-key.csv", "03-checklist.txt"):
                assert pack.read("examples/industries/" + slug + "/" + name) == kit.read(name)
    for sample in ("scenarios", "freight-tests"):
        for source in (Path(__file__).parent.parent / "public/resources" / sample).glob("*"):
            if source.suffix in {".txt", ".csv"}:
                assert pack.read("examples/" + sample + "/" + source.name) == source.read_bytes()
featured_calculators = [path for path in pages["/tools"].calculator_links if path in calculators and featured_workbook in pages[path].section_links["main"]]
assert len(featured_calculators) == 8
for path, tools in ((full_workbook, calculator_examples), (featured_workbook, featured_calculators)):
    with ZipFile(BytesIO(fetch(path)[1])) as workbook:
        tabs = ElementTree.fromstring(workbook.read("xl/workbook.xml")).findall(".//{*}sheet")
        assert [tab.get("name") for tab in tabs] == [calculator_examples[tool][0] for tool in tools], path
        for i, tool in enumerate(tools, 1):
            tab, reference = calculator_examples[tool]
            sheet = ElementTree.fromstring(workbook.read(f"xl/worksheets/sheet{i}.xml"))
            assert sheet.findall(".//{*}dataValidation") and not sheet.findall('.//{*}c[@t="e"]')
            column = {"Draws": "I", "Tickets": "H"}.get(tab, "G")
            assert float(sheet.find(f'.//{{*}}c[@r="{column}12"]/{{*}}v').text) == reference, tab
            assert sheet.find(f'.//{{*}}c[@r="{column}44"]/{{*}}f') is not None, tab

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
        # The POD exercise withholds the answer columns and scores a single missing signature.
        assert rows[0][9:] == ["Expected decision", "Next step"]
        assert all(row[1:3] == ["Delivered", "Blank"] for row in rows[1:])
        assert [row[4] for row in rows[1:]] == ["Signed", "Signed", "Signed", "Signature page missing"]
        assert "Existing invoice" in rows[2][3] and rows[1][7] == "Missing" and "different load" in rows[3][7]

ORG_ID = origin + "/#organization"
BRAIN_OS_ID = origin + "/brain-os#software"
FORBIDDEN_SCHEMA = re.compile(r"\b(RJS|Nova|Yates|Yatrix)\b|industrial groups?", re.I)


def schema_types(node):
    declared = node.get("@type")
    if declared is None:
        return []
    return declared if isinstance(declared, list) else [declared]


def walk_schema(value, visit):
    if isinstance(value, list):
        for item in value:
            walk_schema(item, visit)
    elif isinstance(value, dict):
        visit(value)
        for item in value.values():
            walk_schema(item, visit)


# The GitHub Pages marketplace at /logistics/new/ is proxied HTML this repo
# does not emit. Every Next.js sitemap page must reuse one Organization @id.
for path, doc in pages.items():
    if path == "/logistics/new/":
        continue
    orgs, ids, banned = [], [], []

    def inspect(node):
        if "Organization" in schema_types(node):
            orgs.append(node)
        if node.get("@id"):
            ids.append(node["@id"])
        banned.extend(key for key in ("offers", "aggregateRating", "review") if key in node)

    walk_schema(doc.schema, inspect)
    assert ORG_ID in ids, (path, "missing shared Organization @id")
    assert len(orgs) == 1, (path, "duplicate Organization", len(orgs))
    assert orgs[0]["@id"] == ORG_ID
    assert orgs[0]["name"] == "Endurance AI Labs"
    assert orgs[0]["url"] == origin + "/"
    assert orgs[0]["logo"]
    assert orgs[0]["sameAs"] == ["https://www.linkedin.com/company/endurance-ai-labs"]
    assert not banned, (path, "forbidden schema property", banned)
    assert not FORBIDDEN_SCHEMA.search(json.dumps(doc.schema)), path
software, = (node for node in pages["/brain-os"].schema if "SoftwareApplication" in schema_types(node))
assert software["@id"] == BRAIN_OS_ID
assert software["name"] == "brainOS"
assert software["applicationCategory"] == "BusinessApplication"
assert software["operatingSystem"] == "Web"
assert software["url"] == origin + "/brain-os"
assert software["publisher"]["@id"] == ORG_ID
assert software["description"] == pages["/brain-os"].meta["description"][0]
assert "offers" not in software
for path in ("/", "/brain-os", "/pricing", "/products", "/use-cases", "/demos", "/book"):
    assert BRAIN_OS_ID in json.dumps(pages[path].schema), path
about_faq, = (node["mainEntity"] for node in pages["/about"].schema if "FAQPage" in schema_types(node))
trust_faq, = (node["mainEntity"] for node in pages["/trust"].schema if "FAQPage" in schema_types(node))
assert len(about_faq) == 3 and len(trust_faq) == 7
for path, required in {
    "/": {"Organization", "WebSite", "WebPage"},
    "/about": {"Organization", "AboutPage"},
    "/brain-os": {"Organization", "SoftwareApplication", "WebPage"},
    "/use-cases/freight-brokerage": {"BreadcrumbList", "WebPage"},
    "/guides": {"CollectionPage"},
    "/demos": {"Organization", "WebPage", "BreadcrumbList"},
    "/case-studies": {"Organization", "WebPage", "BreadcrumbList"},
    "/values": {"Organization", "WebPage", "BreadcrumbList"},
    "/book": {"Organization", "WebPage", "BreadcrumbList"},
    "/use-cases": {"Organization", "CollectionPage", "BreadcrumbList"},
    "/tools": {"Organization", "CollectionPage", "BreadcrumbList"},
    "/products": {"Organization", "CollectionPage", "BreadcrumbList"},
    "/pilots": {"Organization", "CollectionPage", "BreadcrumbList"},
}.items():
    assert required <= {obj["@type"] for obj in pages[path].schema}, path
assert "/guides" in pages["/"].links and guides <= pages["/guides"].links
for path, record in walkthroughs.items():
    headers, transcript = fetch(path + "/transcript")
    assert headers.get_content_type() == "text/plain" and record in transcript.decode(), path
    assert "attachment" in headers.get("Content-Disposition", "") and "noindex" in headers.get("X-Robots-Tag", ""), path
    for step in (1, 2):
        assert fetch(f"{path}-{step}.webp")[0].get_content_type() == "image/webp", path
for path in guides | resources | walkthroughs.keys() | {"/brain-os/use-cases", "/brain-os/technical", "/margins/proof", research, planning}:
    doc = pages[path]
    article, = (obj for obj in doc.schema if obj["@type"] == "Article")
    assert article["url"] == article["mainEntityOfPage"] == origin + path
    assert article["headline"] == doc.h1[0], path
    assert doc.meta["og:image"] == [article["image"]], (path, "article image")
    assert article["publisher"]["@id"] == article["author"]["@id"] == ORG_ID
    if path in finance_examples:
        assert article["about"]["name"] == "Financial Ops"
    elif path == research:
        assert [brand["name"] for brand in article["about"]] == ["brainOS", "Margins"]
    else:
        assert article["about"]["name"] == ("Margins" if "commission" in path or "margins-" in path or path == "/margins/proof" else "brainOS")
    assert "By Endurance AI Labs" in " ".join(" ".join(doc.copy).split())
    stamps = [article[key] for key in ("datePublished", "dateCreated", "dateModified") if key in article]
    assert stamps and stamps == sorted(stamps) and all(day in doc.dates for day in stamps), (path, stamps)
    breadcrumbs, = (obj["itemListElement"] for obj in doc.schema if obj["@type"] == "BreadcrumbList")
    assert breadcrumbs[-1]["item"] == article["url"] and breadcrumbs[-1]["name"] == article["headline"], path
    assert breadcrumbs[0]["item"].removeprefix(origin) in pages, (path, "missing breadcrumb destination")
    if path in guides | resources | walkthroughs.keys() | {research, planning}:
        assert len(article["citation"]) >= 2 and any(urlsplit(a).path == "/book" for a in doc.links), path
        for source in article["citation"]:
            if source in references:
                assert source in doc.section_links["main"], (path, source)
                continue
            assert source.startswith(origin + "/") and source[len(origin):] in doc.links, (path, source)
            assert urlsplit(source).path in pages, source
for path, brand in {"/": "brainOS", "/brain-os": "brainOS", "/margins": "Margins",
                    "/financial-ops": "Financial Ops", "/crm": "Endurance CRM", "/looking-glass": "Looking Glass"}.items():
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
for path in guides | brain_os | resources | directories | sector_paths.keys() | additions | {"/", "/demos", "/book", "/margins/proof"}:
    assert origin + path in reading_list, path
for path in ("/system", "/logistics/access", "/investments/access", "/copperline/access"):
    assert any("noindex" in s for s in Document(fetch(path)[1].decode()).meta["robots"]), path
for path in ("/demos/freight.html", "/demos/dealership.html", "/demos/construction/index.html",
             "/demos/real-estate.html", "/brain/demo", "/brain/reel", "/brain/console"):
    assert "noindex" in fetch(path)[0]["X-Robots-Tag"], path
for old, new in {
    **consolidated, **{old + "/": new for old, new in consolidated.items()},
    "/brain.html": "/brain-os", "/brain-plans.html": "/pricing",
    "/index.html": "/", "/technical.html": "/brain-os/technical",
    "/technical": "/brain-os/technical", "/brain-os/case-studies": "/case-studies",
    "/logistics/new?source=check": "/logistics/new/?source=check",
}.items():
    location = fetch(old, 308)[0]["Location"]
    assert urljoin(options.base, location) == urljoin(options.base, new), (old, location)
if options.review:
    template = Path(__file__).with_name("answer-review.html").read_text(encoding="utf-8")
    data = json.dumps({"date": date.today().isoformat(), "questions": questions[:len(prompts)]}).replace("<", "\\u003c")
    options.review.write_text(template.replace("__QUESTIONS__", data), encoding="utf-8")
print(f"Passed source checks for {len(questions)} buyer questions. AI citations require independent observation.")
print(f"Passed for {len(pages)} sitemap URLs, {len(priorities)} priority URLs, nine downloads, 12 pilot kits, {len(references)} references, "
      f"{len(images)} share images, {len(agents)} crawler policies, "
      f"{len(reading_list)} reading list URLs, booking paths, internal fragments, schema, guide sources, exclusions and redirects.")
