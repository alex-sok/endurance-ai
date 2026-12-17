import type {
  Evaluation,
  FiredRule,
  IndustryId,
  LeadInput,
  PageFacts,
  ReasonNotToSend,
  RevenueBandId,
  Tier,
} from "./types.ts";

export const PUBLIC_BOOKING_URL = "https://calendar.notion.so/meet/alexsok/endurance-intro";

const ICP = new Set<IndustryId>([
  "auto-dealerships",
  "logistics-carrier",
  "logistics-broker",
  "construction",
  "manufacturing",
  "real-estate",
]);

const ADJACENT = new Set<IndustryId>(["energy", "facilities", "architecture", "golf"]);

const IN_BAND = new Set<RevenueBandId>(["10-50", "50-150", "150-300"]);

const PERSONAL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "gmx.com",
  "mail.com",
  "yandex.com",
  "zoho.com",
]);

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.info",
  "tempmail.com",
  "yopmail.com",
  "10minutemail.com",
  "trashmail.com",
  "sharklasers.com",
  "dispostable.com",
  "getnada.com",
  "maildrop.cc",
]);

const VENDOR_DOMAINS = new Set([
  "zapier.com",
  "n8n.io",
  "make.com",
  "uipath.com",
  "mcleodsoftware.com",
  "samsara.com",
  "gomotive.com",
  "dat.com",
  "truckstop.com",
  "procore.com",
  "viewpoint.com",
  "yardi.com",
  "cdkglobal.com",
  "tekion.com",
  "reyrey.com",
]);

const VENDOR_NAMES = new Set([
  "zapier",
  "n8n",
  "uipath",
  "samsara",
  "motive",
  "mcleod",
  "procore",
  "yardi",
  "tekion",
]);

const INDUSTRY_LABEL: Record<IndustryId, string> = {
  "auto-dealerships": "auto dealerships",
  "logistics-carrier": "freight carrier",
  "logistics-broker": "freight broker",
  construction: "construction",
  manufacturing: "manufacturing",
  "real-estate": "real estate",
  energy: "energy",
  facilities: "facilities management",
  architecture: "architecture",
  golf: "golf courses",
  other: "other",
  unknown: "unknown",
};

const BAND_LABEL: Record<RevenueBandId, string> = {
  "under-10": "under $10 million",
  "10-50": "$10 million to $50 million",
  "50-150": "$50 million to $150 million",
  "150-300": "$150 million to $300 million",
  "over-300": "over $300 million",
  unknown: "unknown",
};

const OPERATOR =
  /\b(owner|founder|co-founder|ceo|coo|cfo|cto|president|principal|partner|operator|general manager|\bgm\b|vp|vice president|director|head of|chief)\b/i;

const STUDENT_ROLE = /\b(student|intern|internship|job seeker)\b/i;
const STUDENT_TEXT =
  /\b(my resume|looking for (a |an )?(job|internship|role)|hire me|i am a student|course credit)\b/i;

const VENDOR_PITCH =
  /\b(partnership opportunity|become a partner|reseller|white-label|we built a (platform|tms|product)|let me show you our (product|platform|demo))\b/i;

const SYSTEM_WORDS: { label: string; pattern: RegExp }[] = [
  { label: "McLeod", pattern: /\bMcLeod\b/ },
  { label: "TMW", pattern: /\bTMW\b/ },
  { label: "Samsara", pattern: /\bSamsara\b/i },
  { label: "Motive", pattern: /\bMotive\b/ },
  { label: "Turvo", pattern: /\bTurvo\b/i },
  { label: "Descartes", pattern: /\bDescartes\b/i },
  { label: "Oracle", pattern: /\bOracle\b/ },
  { label: "SAP", pattern: /\bSAP\b/ },
  { label: "NetSuite", pattern: /\bNetSuite\b/i },
  { label: "QuickBooks", pattern: /\bQuickBooks\b/i },
  { label: "Salesforce", pattern: /\bSalesforce\b/i },
  { label: "CDK", pattern: /\bCDK\b/ },
  { label: "Reynolds", pattern: /\bReynolds\b/ },
  { label: "Dealertrack", pattern: /\bDealertrack\b/i },
  { label: "Tekion", pattern: /\bTekion\b/i },
  { label: "Procore", pattern: /\bProcore\b/i },
  { label: "Viewpoint", pattern: /\bViewpoint\b/i },
  { label: "Yardi", pattern: /\bYardi\b/i },
  { label: "AppFolio", pattern: /\bAppFolio\b/i },
  { label: "a TMS", pattern: /\bTMS\b/ },
  { label: "an ELD", pattern: /\bELD\b/ },
  { label: "an ERP", pattern: /\bERP\b/ },
];

const TYPICAL_SYSTEMS: Partial<Record<IndustryId, string>> = {
  "logistics-carrier":
    "Typical for a regional carrier, and not confirmed here: a transportation system, an ELD or telematics feed, and driver messaging.",
  "logistics-broker":
    "Typical for a freight broker, and not confirmed here: a transportation system and a load board.",
  "auto-dealerships":
    "Typical for a dealer group, and not confirmed here: a dealer management system, an inventory feed, and a service scheduler.",
  construction:
    "Typical for a contractor, and not confirmed here: a project system, a document set, and an accounting ledger.",
  manufacturing:
    "Typical for a plant, and not confirmed here: an ERP, quality records, and supplier documents.",
  "real-estate":
    "Typical for an operator, and not confirmed here: a property system, lease files, and a vendor list.",
  energy: "Typical for an operator, and not confirmed here: asset records, maintenance history, and operating procedures.",
  facilities:
    "Typical for a facilities team, and not confirmed here: work orders, service agreements, and site procedures.",
  architecture:
    "Typical for a studio, and not confirmed here: drawings, specifications, and a submittal log.",
  golf: "Typical for a club, and not confirmed here: a tee sheet, caddie assignments, and member records.",
};

const WORKFLOWS: Partial<Record<IndustryId, string[]>> = {
  "logistics-carrier": [
    "BrainOS load status: the order, the stops, and the latest driver update in one answer, with the source named.",
    "BrainOS paperwork: delivered loads missing proof of delivery, and a request a person reviews before it is sent.",
    "BrainOS billing view: delivered work that has no bill date yet.",
  ],
  "logistics-broker": [
    "BrainOS carrier list for a lane, drawn from history, for a person to call.",
    "BrainOS load board posting as a draft a person confirms.",
    "Margins, the brokerage pay product, only if they settle commissions from loads. It is not a fit for a carrier that does not broker freight.",
  ],
  "auto-dealerships": [
    "BrainOS on inventory, so sales and service read the same vehicle record.",
    "BrainOS lead follow-up, drafted for a person to send.",
    "BrainOS service handoff, so the visit does not depend on someone remembering the last conversation.",
  ],
  construction: [
    "BrainOS on project documents, field updates, and approvals in one place.",
    "A person still confirms anything that changes the job.",
  ],
  manufacturing: [
    "BrainOS on production records, quality procedures, and supplier documents.",
    "The next person on the job can see the source, not a retelling.",
  ],
  "real-estate": [
    "BrainOS on property records, leases, and vendor coordination.",
    "Answers stay tied to the document they came from.",
  ],
  energy: ["BrainOS on asset documentation, maintenance records, and operating procedures."],
  facilities: ["BrainOS on work orders, service agreements, and site procedures."],
  architecture: ["BrainOS on drawing revisions, consultant updates, and submittals."],
  golf: ["BrainOS on the tee sheet, caddie yard, and clubhouse, where a club wants that connection."],
};

const QUESTIONS: Partial<Record<IndustryId, string[]>> = {
  "logistics-carrier": [
    "Which system does dispatch actually use, and who is allowed to change an order?",
    "Where does the day get stuck: finding the load, reaching the driver, or getting the paperwork billed?",
    "Who has to agree before a change in that system sticks?",
  ],
  "logistics-broker": [
    "Which system holds the load, and which load board do brokers post to?",
    "Where does a covered load still wait on a person: carrier check, paperwork, or pay?",
    "Who approves a rate before it is sent?",
  ],
  "auto-dealerships": [
    "Which system is the inventory record, and does service see the same one?",
    "Where do customer conversations go after the visit?",
    "Who can change a deal after it is written?",
  ],
  construction: [
    "Which system is the job record the field and the office both trust?",
    "Where do updates sit before they reach the people who need them?",
    "Which approvals cannot move without a named person?",
  ],
  manufacturing: [
    "Which system is the record for a job on the floor?",
    "Where do quality and supplier documents live relative to that record?",
    "Who has to sign off before a change hits production?",
  ],
  "real-estate": [
    "Which system holds the property and the lease?",
    "Where do vendor and tenant conversations leave the record?",
    "Who approves a change that touches rent or a contract?",
  ],
};

const DEFAULT_QUESTIONS = [
  "Which system of record does the daily work live in?",
  "Where does that work get stuck between people or systems?",
  "Who has to approve a change before it is real?",
];

const INFERENCE: Partial<Record<IndustryId, string>> = {
  "logistics-carrier":
    "Inference, not a measured finding: carrier teams often lose time chasing a load status, a driver update, and paperwork that is not on the load yet.",
  "logistics-broker":
    "Inference, not a measured finding: brokerage desks often lose time covering a lane, retyping a posting, and settling pay from a system nobody fully trusts.",
  "auto-dealerships":
    "Inference, not a measured finding: sales and service often work from different records of the same vehicle and the same customer.",
  construction:
    "Inference, not a measured finding: the field and the office often hold two versions of the same job.",
  manufacturing:
    "Inference, not a measured finding: the floor and the office often cannot see the same job record.",
  "real-estate":
    "Inference, not a measured finding: leases, vendors, and property history often sit in different files.",
};

function oneLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
}

function plain(value: string): string {
  return value
    .replace(/[\u2014\u2013]/g, ", ")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function domainOf(email: string): string {
  return email.split("@")[1]?.trim().toLowerCase() ?? "";
}

function hostOf(website: string): string {
  try {
    return new URL(website).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function bandFromMillions(millions: number): RevenueBandId {
  if (millions < 10) return "under-10";
  if (millions <= 50) return "10-50";
  if (millions <= 150) return "50-150";
  if (millions <= 300) return "150-300";
  return "over-300";
}

function sentenceAround(text: string, index: number): string {
  const before = text.lastIndexOf(".", index - 1);
  const start = before === -1 ? 0 : before + 1;
  const after = text.indexOf(".", index);
  const end = after === -1 ? Math.min(text.length, index + 80) : after + 1;
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

function findRevenue(text: string): { millions: number; quote: string } | null {
  const patterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(billion|million|bn|m)\b/i,
    /\b(\d+(?:\.\d+)?)\s*(billion|million)\b/i,
    /\$\s*(\d{1,3}(?:,\d{3})+)\b/,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (!match) continue;
    const quote = sentenceAround(text, match.index);
    if (!/\$|revenue|sales/i.test(quote)) continue;
    let millions = Number(match[1].replace(/,/g, ""));
    const unit = (match[2] ?? "").toLowerCase();
    if (!match[2] && match[0].includes(",")) millions = millions / 1_000_000;
    else if (unit === "billion" || unit === "bn") millions *= 1000;
    if (!Number.isFinite(millions) || millions <= 0 || millions > 100_000) continue;
    return { millions, quote };
  }
  return null;
}

function inferIndustry(text: string): IndustryId | null {
  const checks: { id: IndustryId; pattern: RegExp }[] = [
    { id: "logistics-broker", pattern: /\b(freight broker|brokerage|3pl|third-party logistics)\b/i },
    { id: "logistics-carrier", pattern: /\b(trucking|truckload|carrier|fleet|freight)\b/i },
    { id: "auto-dealerships", pattern: /\b(dealership|dealer group|auto group)\b/i },
    { id: "construction", pattern: /\b(general contractor|\bconstruction\b|job site|subcontractor)\b/i },
    { id: "manufacturing", pattern: /\b(manufactur|production line|plant floor)\b/i },
    { id: "real-estate", pattern: /\b(real estate|property management|multifamily)\b/i },
    { id: "energy", pattern: /\b(utility|pipeline|power plant|\benergy\b)\b/i },
    { id: "facilities", pattern: /\bfacilities management\b/i },
    { id: "architecture", pattern: /\barchitecture firm\b/i },
    { id: "golf", pattern: /\bgolf (course|club)\b/i },
  ];
  return checks.find((check) => check.pattern.test(text))?.id ?? null;
}

function systemsMentioned(text: string): string[] {
  const found: string[] = [];
  for (const entry of SYSTEM_WORDS) {
    if (entry.pattern.test(text) && !found.includes(entry.label)) found.push(entry.label);
  }
  return found;
}

function firstName(name: string): string {
  const cleaned = oneLine(name);
  return cleaned.split(" ")[0] || "there";
}

function capTier(tier: Tier, cap: "B" | "C" | null, disqualify: boolean): Tier {
  if (disqualify) return "disqualify";
  if (cap === "C" && (tier === "A" || tier === "B")) return "C";
  if (cap === "B" && tier === "A") return "B";
  return tier;
}

export function evaluateLead(lead: LeadInput, page: PageFacts, bookingUrl = PUBLIC_BOOKING_URL): Evaluation {
  const rules: FiredRule[] = [];
  const reasons: ReasonNotToSend[] = [];
  const unknowns: string[] = [];
  const email = oneLine(lead.email).toLowerCase();
  const domain = domainOf(email);
  const company = oneLine(lead.company);
  const role = oneLine(lead.role);
  const work = oneLine(lead.work);
  const website = oneLine(lead.website);
  const pageText = [page.title, page.description, page.excerpt].filter(Boolean).join(" ");
  const combined = `${work} ${pageText}`;

  const stated = findRevenue(work) ?? findRevenue(pageText);
  let band: RevenueBandId = lead.revenueBand;
  let revenueLine = "Revenue band: unknown. They did not state one, and no public page stated one.";
  if (stated) {
    band = bandFromMillions(stated.millions);
    const formNote =
      lead.revenueBand === "unknown"
        ? "The form did not select a band."
        : `The form selected ${BAND_LABEL[lead.revenueBand]}.`;
    revenueLine = `Revenue band: about $${stated.millions} million, from this phrase: "${stated.quote.replace(/\.+$/, "")}". ${formNote} That figure is ${BAND_LABEL[band]}.`;
    rules.push({
      id: IN_BAND.has(band) ? "revenue-in-band" : band === "under-10" ? "revenue-too-small" : "revenue-too-large",
      points: IN_BAND.has(band) ? 30 : 0,
      detail: revenueLine,
    });
  } else if (lead.revenueBand === "unknown") {
    rules.push({ id: "revenue-unknown", points: 0, detail: "No revenue figure on the form or the public page." });
    unknowns.push("Revenue band is unknown.");
  } else {
    revenueLine = `Revenue band: ${BAND_LABEL[lead.revenueBand]}, selected on the form. No exact figure was stated.`;
    rules.push({
      id: IN_BAND.has(lead.revenueBand)
        ? "revenue-in-band"
        : lead.revenueBand === "under-10"
          ? "revenue-too-small"
          : "revenue-too-large",
      points: IN_BAND.has(lead.revenueBand) ? 30 : 0,
      detail: revenueLine,
    });
  }

  let industry: IndustryId = lead.industry;
  let industrySource = "selected on the form";
  if (industry === "unknown" || industry === "other") {
    const inferred = inferIndustry(combined);
    if (inferred) {
      industry = inferred;
      industrySource = "inferred from their note or the public page, because the form did not name an industry";
    }
  }
  const industryLine = `Industry: ${INDUSTRY_LABEL[industry]} (${industrySource}).`;
  if (ICP.has(industry)) {
    rules.push({ id: "icp-industry", points: 40, detail: `${industryLine} This is inside the ICP.` });
  } else if (ADJACENT.has(industry)) {
    rules.push({
      id: "adjacent-industry",
      points: 18,
      detail: `${industryLine} endurance publishes work for this industry. It is outside the current ICP.`,
    });
  } else if (industry === "unknown") {
    rules.push({ id: "industry-unknown", points: 0, detail: "Industry was not selected and could not be inferred." });
    unknowns.push("Industry is unknown.");
  } else {
    rules.push({ id: "outside-industry", points: 0, detail: `${industryLine} This is outside the ICP.` });
  }

  const operator = OPERATOR.test(role) && !STUDENT_ROLE.test(role);
  if (operator) rules.push({ id: "operator-role", points: 15, detail: `Role "${role}" reads as an operator.` });
  else if (role) rules.push({ id: "role-not-operator", points: 0, detail: `Role "${role}" is not an operator title.` });
  else {
    rules.push({ id: "role-missing", points: 0, detail: "No role was given." });
    unknowns.push("Role is unknown.");
  }

  if (work.length >= 40) rules.push({ id: "work-described", points: 10, detail: "They described the work in their own words." });
  else rules.push({ id: "work-thin", points: 0, detail: "The note about the work is missing or very short." });

  if (company) rules.push({ id: "company-named", points: 5, detail: `Company: ${company}.` });
  else rules.push({ id: "company-missing", points: 0, detail: "No company name." });

  if (website || page.fetched) {
    rules.push({
      id: "website-present",
      points: 5,
      detail: page.fetched ? `Public page fetched: ${page.url ?? website}.` : `Website given: ${website}. It was not fetched.`,
    });
  } else {
    rules.push({ id: "website-missing", points: 0, detail: "No website, and the email domain was not fetched." });
    unknowns.push("Company website is unknown.");
  }

  const mentioned = systemsMentioned(combined);
  const typical = TYPICAL_SYSTEMS[industry];
  const systems = [
    mentioned.length
      ? `Named in their note or on the public page: ${mentioned.join(", ")}. A name here only means the word appeared. It is not proof they run it.`
      : "No system was named in the note or on the public page.",
    typical ?? "No typical-systems note for this industry.",
  ].join(" ");

  if (PERSONAL_DOMAINS.has(domain)) {
    reasons.push({ id: "personal-email", detail: `Email domain ${domain} is a personal mailbox.` });
  }
  if (domain.endsWith(".edu")) {
    reasons.push({ id: "academic-email", detail: `Email domain ${domain} is an academic address.` });
  }
  if (DISPOSABLE_DOMAINS.has(domain) || (work.match(/https?:\/\//gi) ?? []).length >= 6) {
    reasons.push({ id: "spam", detail: "Disposable email domain or a note that is mostly links." });
  }
  const vendor =
    VENDOR_DOMAINS.has(domain) ||
    VENDOR_NAMES.has(company.toLowerCase()) ||
    VENDOR_PITCH.test(work);
  if (vendor) {
    reasons.push({
      id: "competitor-or-vendor",
      detail: "The domain, company, or note looks like a software vendor pitching endurance, not an operator buying.",
    });
  }
  const student = STUDENT_ROLE.test(role) || STUDENT_TEXT.test(work);
  if (student) {
    reasons.push({ id: "student-or-job-seeker", detail: "The role or the note reads as a student or a job seeker." });
  }
  if (band === "under-10") {
    reasons.push({ id: "too-small", detail: "Stated revenue is under $10 million, below the ICP band." });
  }
  if (band === "over-300") {
    reasons.push({ id: "too-large", detail: "Stated revenue is over $300 million, above the ICP band." });
  }

  const customerHosts = new Set(lead.knownCustomerDomains.map((item) => item.trim().toLowerCase()).filter(Boolean));
  const siteHost = hostOf(website || page.url || "");
  if (customerHosts.size === 0) {
    unknowns.push("Existing customer: not checked. LEAD_AGENT_KNOWN_CUSTOMER_DOMAINS is empty.");
  } else if (customerHosts.has(domain) || (siteHost && customerHosts.has(siteHost))) {
    reasons.push({
      id: "existing-customer",
      detail: `Domain ${customerHosts.has(domain) ? domain : siteHost} is on the known customer list.`,
    });
  }

  const missing: string[] = [];
  if (!company) missing.push("company");
  if (!role) missing.push("role");
  if (work.length < 40) missing.push("what they want to talk about");
  if (missing.length) {
    reasons.push({ id: "missing-info", detail: `Missing: ${missing.join(", ")}.` });
  }

  if (!page.fetched && website) unknowns.push(`Website was not fetched${page.error ? `: ${page.error}` : "."}`);
  if (page.fetched && !page.description && !page.excerpt) unknowns.push("The public page had no readable text.");
  unknowns.push("App Store: unknown. This site does not publish a BrainOS App Store catalog, so no app is named.");

  const score = Math.max(0, Math.min(100, rules.reduce((sum, rule) => sum + rule.points, 0)));
  const disqualify = reasons.some((reason) =>
    reason.id === "spam" || reason.id === "student-or-job-seeker" || reason.id === "competitor-or-vendor",
  );
  const outsideIcp = !ICP.has(industry) && !ADJACENT.has(industry);
  let cap: "B" | "C" | null = null;
  if (band === "under-10" || band === "over-300" || industry === "other" || (outsideIcp && industry !== "unknown")) {
    cap = "C";
  } else if (
    industry === "unknown" ||
    band === "unknown" ||
    !company ||
    !operator ||
    domain.endsWith(".edu") ||
    reasons.some((reason) => reason.id === "existing-customer")
  ) {
    cap = "B";
  }
  const rawTier: Tier = score >= 80 ? "A" : score >= 50 ? "B" : "C";
  const tier = capTier(rawTier, cap, disqualify);
  if (cap && tier !== rawTier) {
    rules.push({ id: "tier-cap", points: 0, detail: `Tier capped at ${tier}. Uncapped score would have been ${rawTier}.` });
  }
  if (disqualify) {
    rules.push({ id: "disqualify", points: 0, detail: "A hard reason not to send set the tier to disqualify." });
  }

  const whoParts = [
    company ? `${oneLine(lead.name) || "Name unknown"} at ${company}.` : `${oneLine(lead.name) || "Name unknown"}. Company unknown.`,
    role ? `Role: ${role}.` : "Role: unknown.",
    email ? `Email: ${email}.` : "Email: unknown.",
    page.fetched && page.title ? `Public page title: ${oneLine(page.title ?? "")}.` : "",
    page.fetched && page.description ? `Public page description: ${oneLine(page.description ?? "").replace(/\.+$/, "")}.` : "",
  ].filter(Boolean);

  const painParts = [
    work ? `They wrote: "${work.slice(0, 500).replace(/\.+$/, "")}."` : "They did not describe the work.",
    INFERENCE[industry] ?? "No industry inference. Do not invent a pain.",
  ];

  const workflows = WORKFLOWS[industry] ?? [
    "No BrainOS workflow is listed for this industry. Do not invent one.",
  ];

  const questions = QUESTIONS[industry] ?? DEFAULT_QUESTIONS;

  const subjectCompany = company || "your company";
  const revenueSentence = stated
    ? `The public note we could read puts revenue at about $${stated.millions} million.`
    : lead.revenueBand !== "unknown"
      ? `You selected revenue of ${BAND_LABEL[lead.revenueBand]}.`
      : "We do not have a revenue figure, so this note does not guess one.";
  const description = page.fetched && page.description ? oneLine(page.description) : "";
  const siteSentence = description
    ? `Your site describes the company as: ${description.endsWith(".") ? description : `${description}.`}`
    : "";
  const emailLines = [
    `${firstName(lead.name)},`,
    "",
    `Thanks for requesting a Strategy Call${company ? ` for ${company}` : ""}.`,
    "",
    siteSentence,
    revenueSentence,
    "",
    "A Strategy Call is 30 minutes and it is free. You can pick a time here:",
    bookingUrl,
    "",
    "If you reply with the name of the system the daily work lives in, we can spend the half hour on that.",
    "",
    "Ramzy Azar",
    "endurance",
  ].filter((line) => line !== undefined);
  const emailBody = plain(emailLines.filter((line, index) => line !== "" || emailLines[index - 1] !== "").join("\n"));

  return {
    score,
    tier,
    rules,
    reasonsNotToSend: reasons,
    who: plain(whoParts.join(" ")),
    revenue: plain(revenueLine),
    industry: plain(industryLine),
    systems: plain(systems),
    pains: plain(painParts.join(" ")),
    workflows: workflows.map((item) => plain(item)),
    apps: "Unknown. endurance has not published a BrainOS App Store catalog on endurancelabs.ai, so this draft names no app.",
    questions: questions.map((item) => plain(item)),
    unknowns,
    email: {
      subject: plain(`Strategy Call${company ? ` for ${subjectCompany}` : ""}`),
      body: emailBody,
    },
  };
}
