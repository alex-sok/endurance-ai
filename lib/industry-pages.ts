// Only the route index is shared with referral tracking. Keep examples,
// pilot plans and the App Store catalog in the server components.
export const sectors = [
  {
    slug: "construction", name: "Construction",
    intro: "Follow a job from bid revisions to monthly billing. Check the drawing set, signed changes and payment history before anyone updates the draw.",
    topics: [
      {
        slug: "wip-schedules", title: "WIP schedules", system: "Job cost ledger", alternative: "WIP spreadsheet",
        question: "How do you spot an underbilled construction job?",
        metric: "jobs reopened after close because of cutoff errors",
      },
      {
        slug: "change-order-billing", title: "Change order billing", system: "Change order register", alternative: "Change log checklist",
        question: "How can a contractor catch a signed change missing from a draw?",
        metric: "signed changes missed or counted twice per draw",
      },
      {
        slug: "pay-applications", title: "Pay applications", system: "Schedule of values", alternative: "Billing module",
        question: "How much of a progress claim goes on this pay application?",
        metric: "dollars of unexplained difference per certificate",
      },
      {
        slug: "bid-addenda", title: "Bid addenda", system: "Takeoff register", alternative: "Drawing comparison tool",
        question: "Which quantities need repricing after a bid addendum?",
        metric: "changed quantities left out of the final bid",
      },
      {
        slug: "drawing-conflicts-and-rfis", title: "Drawing conflicts and RFIs", system: "Drawing register", alternative: "RFI template",
        question: "What belongs in a request for information about conflicting plans?",
        metric: "drafts returned for missing or obsolete references",
      },
    ],
  },
  {
    slug: "manufacturing", name: "Manufacturing",
    intro: "Trace a supplier invoice, a short production run or a quality hold back to the order, lot and receipt that explain it.",
    topics: [
      {
        slug: "supplier-invoice-matching", title: "Supplier invoice matching", system: "Purchasing and receiving", alternative: "ERP matching rules",
        question: "How do you check an invoice against a partial receipt?",
        metric: "duplicate receipts and false quantity holds per batch",
      },
      {
        slug: "production-shortages", title: "Production shortages", system: "Inventory reservations", alternative: "Materials planning report",
        question: "Which parts could leave a scheduled run short?",
        metric: "uncovered requirements first discovered on the run date",
      },
      {
        slug: "job-cost-variance", title: "Job cost variance", system: "Production costing", alternative: "Job costing workbook",
        question: "Why did a manufacturing job run over its cost estimate?",
        metric: "manual adjustments needed to reproduce a closed job",
      },
      {
        slug: "quality-hold-tracing", title: "Quality hold tracing", system: "Quality and inventory records", alternative: "Lot trace report",
        question: "Which production jobs reference a lot on quality hold?",
        metric: "affected orders missing from the review list",
      },
      {
        slug: "customer-order-entry", title: "Customer order entry", system: "Customer order inbox", alternative: "Structured order import",
        question: "When should an incoming purchase order stay in draft?",
        metric: "duplicate drafts and unverified address changes",
      },
    ],
  },
  {
    slug: "real-estate", name: "Real estate",
    intro: "Follow a property from the broker inbox through diligence, monthly reporting and capital projects. See which documents support an explanation and which questions stay open.",
    topics: [
      {
        slug: "broker-deal-intake", title: "Broker deal intake", system: "Broker inbox and CRM", alternative: "CRM duplicate rules",
        question: "How do you turn a crowded broker inbox into a usable deal list?",
        metric: "duplicate offerings and incomplete files passed to review",
      },
      {
        slug: "property-diligence", title: "Property diligence", system: "Deal room index", alternative: "Shared diligence checklist",
        question: "What diligence documents are still missing from a deal room?",
        metric: "requests closed against outdated or unrelated files",
      },
      {
        slug: "property-budget-variance", title: "Property budget variance", system: "Property ledger and budget", alternative: "Variance workbook",
        question: "How much of a property’s income shortfall remains unexplained?",
        metric: "variance dollars attributed without a supporting entry",
      },
      {
        slug: "lease-rollover-tracking", title: "Lease rollover tracking", system: "Lease abstracts and calendar", alternative: "Calendar reminders",
        question: "Which lease expirations need a closer look this month?",
        metric: "expired or superseded dates left on the active calendar",
      },
      {
        slug: "capital-draw-review", title: "Capital draw review", system: "Project draw ledger", alternative: "Draw spreadsheet",
        question: "How much of a project draw does the progress report support?",
        metric: "overlapping payments missed during draw review",
      },
    ],
  },
  {
    slug: "auto-dealerships", name: "Auto dealerships",
    intro: "Compare service notes, repair orders, parts arrivals and lender updates. See who owns the next step when a claim, vehicle or deal is waiting.",
    topics: [
      {
        slug: "warranty-claim-follow-up", title: "Warranty claim follow-up", system: "Warranty portal", alternative: "Warranty status report",
        question: "How do you separate missing warranty paperwork from a short payment?",
        metric: "short payments mistaken for missing documents",
      },
      {
        slug: "special-parts-arrivals", title: "Special parts arrivals", system: "Parts inventory", alternative: "Arrival notifications",
        question: "Which customers need a return visit after parts arrive?",
        metric: "unnecessary callbacks and arrivals without a follow-up",
      },
      {
        slug: "reconditioning-delays", title: "Reconditioning delays", system: "Service order queue", alternative: "Aging dashboard",
        question: "What is holding up a used vehicle in reconditioning?",
        metric: "vehicles assigned to the wrong delay category",
      },
      {
        slug: "aged-inventory-transfers", title: "Aged inventory transfers", system: "Dealer inventory and sales", alternative: "Inventory aging report",
        question: "Which aging vehicles warrant a store transfer review?",
        metric: "transfer candidates based on noncomparable sales",
      },
      {
        slug: "deal-funding-follow-up", title: "Deal funding follow-up", system: "Lender status feed", alternative: "Funding checklist",
        question: "Why is a delivered deal still waiting for funding?",
        metric: "duplicate document requests and premature funding closures",
      },
    ],
  },
  {
    slug: "architecture-firms", name: "Architecture firms",
    intro: "Work through a library proposal, a scope change and conflicting drawing references. Check which records a project architect or principal needs before issuing a response.",
    topics: [
      {
        slug: "rfq-response-planning", title: "RFQ response planning", system: "Proposal library", alternative: "General AI writing assistant",
        question: "How do you fit the right project examples into a short architecture RFQ?",
        metric: "required items omitted or unsupported in the first draft",
      },
      {
        slug: "submittal-coordination", title: "Submittal coordination", system: "Submittal register", alternative: "Submittal log",
        question: "Who should review a submittal that conflicts with the drawings?",
        metric: "replies drafted from a superseded detail",
      },
      {
        slug: "design-scope-fees", title: "Design scope fees", system: "Staff rate sheets", alternative: "Fee spreadsheet",
        question: "How do you trace a fee change back to design hours?",
        metric: "fee lines repriced outside the requested scope",
      },
      {
        slug: "unbilled-design-work", title: "Unbilled design work", system: "Project timesheets", alternative: "Project accounting report",
        question: "How much logged work still needs a billing decision?",
        metric: "unbilled balances that cannot be traced to a time entry",
      },
      {
        slug: "drawing-revision-review", title: "Drawing revision review", system: "Drawing and specification index", alternative: "Drawing markup software",
        question: "How do you track a discrepancy between a door schedule and a specification?",
        metric: "open comments lost between drawing issues",
      },
    ],
  },
  {
    slug: "energy", name: "Energy",
    intro: "Check field documentation, ticket amounts and maintenance records. These examples organize paperwork for review. The site team retains operational decisions.",
    topics: [
      {
        slug: "inspection-closeout", title: "Inspection closeout", system: "Inspection records", alternative: "Digital inspection form",
        question: "Which records are missing from an inspection file?",
        metric: "files marked complete with missing evidence",
      },
      {
        slug: "field-ticket-billing", title: "Field ticket billing", system: "Field ticket ledger", alternative: "Ticket billing rules",
        question: "How do you reproduce the amount on a crew ticket?",
        metric: "duplicate hours or unsupported equipment charges",
      },
      {
        slug: "maintenance-meter-records", title: "Maintenance meter records", system: "Asset meter history", alternative: "Maintenance system alerts",
        question: "How do planners check a service reminder based on operating hours?",
        metric: "reminders calculated from a stale or mismatched meter",
      },
      {
        slug: "backcharge-records", title: "Backcharge records", system: "Contract and field logs", alternative: "Backcharge register",
        question: "What evidence supports a contractor backcharge?",
        metric: "charges linked to unrelated field work",
      },
      {
        slug: "outage-documentation", title: "Outage documentation", system: "Maintenance document control", alternative: "Outage document checklist",
        question: "Which outage job cards are missing approved drawings?",
        metric: "job cards linked to an unapproved revision",
      },
    ],
  },
  {
    slug: "facilities", name: "Facilities management",
    intro: "Link occupant requests, vendor visits and maintenance reports to the right building. Check what needs attention at shift change or before a service agreement renews.",
    topics: [
      {
        slug: "work-order-triage", title: "Work order triage", system: "Service inbox", alternative: "Ticket routing rules",
        question: "When do several occupant reports belong on one work order?",
        metric: "distinct incidents incorrectly combined",
      },
      {
        slug: "vendor-visit-verification", title: "Vendor visit verification", system: "Vendor service logs", alternative: "Invoice matching spreadsheet",
        question: "How many visits does a service invoice actually document?",
        metric: "unsupported visits cleared for payment",
      },
      {
        slug: "preventive-maintenance-reports", title: "Preventive maintenance reports", system: "Asset service schedule", alternative: "Maintenance system reminders",
        question: "Which scheduled services are still missing documentation?",
        metric: "missing reports hidden by a prior service record",
      },
      {
        slug: "shift-handoff", title: "Shift handoff", system: "Dispatch and site logs", alternative: "Shift handoff board",
        question: "What should an evening facilities team see at handoff?",
        metric: "rescheduled visits missed at shift change",
      },
      {
        slug: "service-agreement-reminders", title: "Service agreement reminders", system: "Service contract calendar", alternative: "Recurring calendar event",
        question: "How do you keep a notice date separate from a renewal date?",
        metric: "reminders tied to the wrong date or contract version",
      },
    ],
  },
  {
    slug: "golf-courses", name: "Golf courses",
    intro: "Follow a cancellation from the tee sheet to the waitlist, then check clubhouse charges, rain checks and the morning handoff to grounds staff.",
    topics: [
      {
        slug: "tee-time-cancellations", title: "Tee time cancellations", system: "Tee sheet and waitlist", alternative: "Booking system waitlist",
        question: "Who should get the first offer when a foursome cancels?",
        metric: "offers sent for unavailable spots or out of order",
      },
      {
        slug: "golf-outing-billing", title: "Golf outing billing", system: "Event bookings and POS", alternative: "Banquet billing worksheet",
        question: "What balance remains after an outing deposit?",
        metric: "deposits allocated to the wrong outing",
      },
      {
        slug: "member-cart-charges", title: "Member cart charges", system: "Member billing ledger", alternative: "Membership billing rules",
        question: "How can the club spot a duplicate cart rental?",
        metric: "valid rental charges flagged as duplicates",
      },
      {
        slug: "rain-check-review", title: "Rain check review", system: "Closure log", alternative: "Rain check register",
        question: "Which groups qualify for a rain check after a course closure?",
        metric: "duplicate credits and eligible groups left off the list",
      },
      {
        slug: "grounds-crew-handoff", title: "Grounds crew handoff", system: "Grounds schedule", alternative: "Daily crew board",
        question: "How should a change to the first tee time reach the grounds team?",
        metric: "schedule changes that miss the crew briefing",
      },
    ],
  },
  {
    slug: "wealth-management", name: "Wealth management",
    intro: "Prepare a review file from statements, billing records and dated reports. The thresholds below are fictional desk settings. Every example ends with a question for the reviewer.",
    topics: [
      {
        slug: "household-statement-freshness", title: "Household statement freshness", system: "Custody statements", alternative: "Meeting preparation checklist",
        question: "Which balances need an update before a household review?",
        metric: "outdated statements included in meeting files",
      },
      {
        slug: "advisory-fee-exceptions", title: "Advisory fee exceptions", system: "Billing statements", alternative: "Fee audit workbook",
        question: "Which billing differences should the operations team investigate?",
        metric: "exceptions calculated with the wrong exclusion version",
      },
      {
        slug: "manager-report-review", title: "Manager report review", system: "Manager report archive", alternative: "Report review checklist",
        question: "When is a manager report missing the context needed for review?",
        metric: "commentary linked to the wrong reporting period",
      },
      {
        slug: "capital-call-records", title: "Capital call records", system: "Capital call forecast", alternative: "Cash forecast workbook",
        question: "What belongs in a cash coverage review file?",
        metric: "amended notices counted twice or in the wrong period",
      },
      {
        slug: "allocation-drift-records", title: "Allocation drift records", system: "Policy statement archive", alternative: "Portfolio system alerts",
        question: "What does a reviewer need to verify an allocation drift flag?",
        metric: "flags based on policies outside their effective dates",
      },
    ],
  },
  {
    slug: "hospitality", name: "Hospitality",
    intro: "Trace a restaurant’s ingredient costs, labor hours and delivery settlements back to a specific unit and service period. Try changes to sample operating thresholds.",
    topics: [
      {
        slug: "food-cost-variance", title: "Food cost variance", system: "Recipe cost ledger", alternative: "Recipe costing sheet",
        question: "Where should a restaurant start when food costs differ from plan?",
        metric: "price changes incorrectly attributed to portion size",
      },
      {
        slug: "daypart-labor-review", title: "Daypart labor review", system: "Time clock and sales", alternative: "Scheduling dashboard",
        question: "Which service period explains a restaurant’s labor variance?",
        metric: "hours assigned to the wrong service period",
      },
      {
        slug: "menu-item-margins", title: "Menu item margins", system: "Menu mix report", alternative: "POS item report",
        question: "Which menu items need a closer look at costs and portions?",
        metric: "items flagged because a size or discount was misclassified",
      },
      {
        slug: "delivery-payout-checks", title: "Delivery payout checks", system: "Platform settlements", alternative: "Settlement spreadsheet",
        question: "How do you trace a delivery payout shortfall to individual orders?",
        metric: "refunds counted twice and unsupported claim amounts",
      },
      {
        slug: "restaurant-unit-review", title: "Restaurant unit review", system: "Unit operating statements", alternative: "Multi-unit dashboard",
        question: "How do you check a low operating margin across restaurant locations?",
        metric: "units compared on inconsistent periods or statements",
      },
    ],
  },
  {
    slug: "legal-services", name: "Legal services",
    intro: "Follow a matter through budget tracking, billing and document collection. These examples cover administrative review with fictional files and firm settings.",
    topics: [
      {
        slug: "matter-budget-tracking", title: "Matter budget tracking", system: "Engagement records", alternative: "Matter budget alerts",
        question: "When should a matter budget go back to the partner for review?",
        metric: "budget alerts calculated against an unapproved cap",
      },
      {
        slug: "billing-lockup-review", title: "Billing lockup review", system: "Matter billing ledger", alternative: "Receivables aging report",
        question: "Where is a matter’s billing delay accumulating?",
        metric: "settled invoices still on the follow-up list",
      },
      {
        slug: "rate-realization-review", title: "Rate realization review", system: "Time entry ledger", alternative: "Realization spreadsheet",
        question: "Why is billed time below its recorded value?",
        metric: "agreed rates classified as discretionary reductions",
      },
      {
        slug: "matter-margin-review", title: "Matter margin review", system: "Staffing cost ledger", alternative: "Profitability report",
        question: "What can explain a matter margin below the firm’s review setting?",
        metric: "costs counted in more than one phase",
      },
      {
        slug: "exhibit-collection", title: "Exhibit collection", system: "Exhibit checklist", alternative: "Exhibit document checklist",
        question: "Which required exhibits are still missing from a matter file?",
        metric: "missing exhibits mistakenly marked as received",
      },
    ],
  },
] as const;

export const sections = ["workflows", "integrations", "compare"] as const;
export type Section = typeof sections[number];
export type Sector = typeof sectors[number];
export type Topic = Sector["topics"][number];
export type HubPath = `/use-cases/${Sector["slug"]}`;
export type TopicPath = {
  [S in Sector as S["slug"]]: `/use-cases/${S["slug"]}/${Section}/${S["topics"][number]["slug"]}`
}[Sector["slug"]];

export function hubPath(sector: Sector): HubPath {
  return `/use-cases/${sector.slug}`;
}

// Use cases, pilot kits, calculators and the footer share this order. All industries keep their routes.
const featuredSlugs = [
  "freight-brokerage", "manufacturing", "construction", "energy",
  "architecture-firms", "real-estate", "golf-courses", "auto-dealerships",
] as const satisfies readonly (Sector["slug"] | "freight-brokerage")[];

export const featuredIndustries = featuredSlugs.map(slug => {
  if (slug === "freight-brokerage") return { slug, name: "Freight brokerage", href: "/use-cases/freight-brokerage" };
  const sector = sectors.find(item => item.slug === slug);
  if (!sector) throw new Error("Missing industry guide for " + slug);
  return { slug, name: sector.name, href: hubPath(sector), sector };
});

export function topicPath(sector: Sector, section: Section, topic: Topic): TopicPath {
  return `${hubPath(sector)}/${section}/${topic.slug}` as TopicPath;
}

export function headline(section: Section, topic: Topic) {
  switch (section) {
    case "workflows": return topic.title;
    case "integrations": return topic.system + " integration plan";
    case "compare": return topic.alternative + " vs. brainOS";
  }
}

function phrase(text: string) {
  return text.replace(/^[A-Z](?=[a-z])/, letter => letter.toLowerCase());
}

function describe(section: Section, topic: Topic) {
  const task = phrase(topic.title);
  switch (section) {
    case "workflows": return `${topic.question} Try a worked example and check for ${topic.metric}.`;
    case "integrations": return `Plan a read-only pilot for ${task}. Match sample fields, test permissions and track ${topic.metric}.`;
    case "compare": return `Compare ${phrase(topic.alternative)} and brainOS for ${task}. Estimate review costs and track ${topic.metric}.`;
  }
}

const scenes = {
  construction: "Excavator at a construction site with tower cranes",
  manufacturing: "Robotic arms on a manufacturing line",
  "real-estate": "Street view of a glass office building",
  "auto-dealerships": "Orange sedan in a dealership showroom",
  "architecture-firms": "Architectural model of a civic building on a drawing table",
  energy: "Field truck beside solar panels and wind turbines",
  facilities: "Reception desk in an office tower lobby",
  "golf-courses": "Flag on a putting green beside a golf cart",
  "wealth-management": "Portfolio and pen on a desk overlooking the city",
  hospitality: "Restaurant at evening service under an orange awning",
  "legal-services": "Case folder and balance scales in a law office",
} satisfies Record<Sector["slug"], string>;

export function panorama(slug: Sector["slug"]) {
  return { url: "/assets/industry/" + slug + ".webp", width: 1200, height: 400, alt: scenes[slug] };
}

type Entry = { title: string; description: string; image: ReturnType<typeof panorama> };
const hubs = {} as Record<HubPath, Entry>;
const articles = {} as Record<TopicPath, Entry & { type: "article" }>;
for (const sector of sectors) {
  const image = panorama(sector.slug);
  hubs[hubPath(sector)] = {
    title: sector.name + " AI workflows and integrations | brainOS",
    description: sector.intro, image,
  };
  for (const section of sections) {
    for (const topic of sector.topics) {
      articles[topicPath(sector, section, topic)] = {
        title: headline(section, topic) + " | " + sector.name + (section === "workflows" ? " · brainOS" : ""),
        description: describe(section, topic), image,
        type: "article",
      };
    }
  }
}
export const industryPages = { ...hubs, ...articles };
