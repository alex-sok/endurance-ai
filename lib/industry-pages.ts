// Use the same task and questions in the directories, guides and metadata.
// Full records, pilot plans and the App Store catalog stay in server components.
export const sectors = [
  {
    slug: "construction", name: "Construction",
    intro: "Follow a job from bid revisions to monthly billing. Check the drawing set, signed changes and payment history before anyone updates the draw.",
    topics: [
      {
        slug: "wip-schedules", title: "WIP schedules", system: "Job cost ledger", alternative: "WIP spreadsheet",
        question: "How do you spot an underbilled construction job?",
        example: "See why a $12,000 gap disappears when progress changes from 68% to 60%.",
        matchQuestion: "Which progress estimate belongs in the month-end job ledger?",
        compareQuestion: "Can a reviewer reconstruct last month’s WIP from the spreadsheet?",
        metric: "jobs reopened after close because of cutoff errors",
      },
      {
        slug: "change-order-billing", title: "Change order billing", system: "Change order register", alternative: "Change log checklist",
        question: "How can a contractor catch a signed change missing from a draw?",
        example: "Trace an $8,400 change order back to the signed revision and the prior draw.",
        matchQuestion: "Which signed revision should you match to the current draw?",
        compareQuestion: "Can a checklist catch a change order that was billed twice?",
        metric: "signed changes missed or counted twice per draw",
      },
      {
        slug: "pay-applications", title: "Pay applications", system: "Schedule of values", alternative: "Billing module",
        question: "How much of a progress claim goes on this pay application?",
        example: "Compare 5% and 10% retainage on the same $80,000 of work.",
        matchQuestion: "How do you keep cumulative work out of this month’s payment column?",
        compareQuestion: "Will the billing module handle a change in retainage?",
        metric: "dollars of unexplained difference per certificate",
      },
      {
        slug: "bid-addenda", title: "Bid addenda", system: "Takeoff register", alternative: "Drawing comparison tool",
        question: "Which quantities need repricing after a bid addendum?",
        example: "Check whether six extra hardware sets are already in the takeoff.",
        matchQuestion: "How do you match hardware counts across two bid revisions?",
        compareQuestion: "Will a drawing overlay catch every quantity change?",
        metric: "changed quantities left out of the final bid",
      },
      {
        slug: "drawing-conflicts-and-rfis", title: "Drawing conflicts and RFIs", system: "Drawing register", alternative: "RFI template",
        question: "What belongs in a request for information about conflicting plans?",
        example: "Follow a dimension mismatch on sheets A4.1 and S2.3 through a revision.",
        matchQuestion: "How do you tell whether two sheets describe the same opening?",
        compareQuestion: "Does the field lead need a better form or the right drawings?",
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
        example: "Match 480 castings to a 500-unit invoice and check a second receipt for 20 more.",
        matchQuestion: "How do you match split receipts without counting the same delivery twice?",
        compareQuestion: "Can the ERP distinguish a second delivery from a duplicate receipt?",
        metric: "duplicate receipts and false quantity holds per batch",
      },
      {
        slug: "production-shortages", title: "Production shortages", system: "Inventory reservations", alternative: "Materials planning report",
        question: "Which parts could leave a scheduled run short?",
        example: "Friday’s run is 28 housings short. Recheck the count when another job reserves 12.",
        matchQuestion: "When does the part have to arrive?",
        compareQuestion: "Can the planning report spot a delivery that arrives too late?",
        metric: "uncovered requirements first discovered on the run date",
      },
      {
        slug: "job-cost-variance", title: "Job cost variance", system: "Production costing", alternative: "Job costing workbook",
        question: "Why did a manufacturing job run over its cost estimate?",
        example: "Trace Job 614’s $500 overrun and recalculate it after a $120 return.",
        matchQuestion: "How should a material return appear against the original job estimate?",
        compareQuestion: "Can a workbook explain a late return after a job closes?",
        metric: "manual adjustments needed to reproduce a closed job",
      },
      {
        slug: "quality-hold-tracing", title: "Quality hold tracing", system: "Quality and inventory records", alternative: "Lot trace report",
        question: "Which production jobs reference a lot on quality hold?",
        example: "Trace lot 62 to three open jobs and check a correction that clears one job from the list.",
        matchQuestion: "Which material issues belong to the lot under review?",
        compareQuestion: "Does the lot trace report find every affected job?",
        metric: "affected orders missing from the review list",
      },
      {
        slug: "customer-order-entry", title: "Customer order entry", system: "Customer order inbox", alternative: "Structured order import",
        question: "When should an incoming purchase order stay in draft?",
        example: "Review 240 units on PO 842 when the buyer supplies a new shipping address.",
        matchQuestion: "How do you distinguish a revised purchase order from a forwarded copy?",
        compareQuestion: "When is a structured order import enough?",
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
        example: "Sort 14 broker emails into 12 deals and track the missing rent roll.",
        matchQuestion: "When do two emails about the same property describe different offerings?",
        compareQuestion: "Can CRM duplicate rules separate a new listing from a resend?",
        metric: "duplicate offerings and incomplete files passed to review",
      },
      {
        slug: "property-diligence", title: "Property diligence", system: "Deal room index", alternative: "Shared diligence checklist",
        question: "What diligence documents are still missing from a deal room?",
        example: "Check which records are still missing after the Cedar Row concessions ledger arrives.",
        matchQuestion: "How do you verify the reporting period on a newly uploaded rent roll?",
        compareQuestion: "Can the shared checklist catch an outdated file?",
        metric: "requests closed against outdated or unrelated files",
      },
      {
        slug: "property-budget-variance", title: "Property budget variance", system: "Property ledger and budget", alternative: "Variance workbook",
        question: "How much of a property’s income shortfall remains unexplained?",
        example: "Separate a $15,000 catch-up from a $24,000 shortfall in operating income.",
        matchQuestion: "Which budget version should you use after a reforecast?",
        compareQuestion: "Can the workbook explain a shortfall without a separate email search?",
        metric: "variance dollars attributed without a supporting entry",
      },
      {
        slug: "lease-rollover-tracking", title: "Lease rollover tracking", system: "Lease abstracts and calendar", alternative: "Calendar reminders",
        question: "Which lease expirations need a closer look this month?",
        example: "Review the expiration date behind a six-month, $150,000 rent gap in a sample lease.",
        matchQuestion: "Can a lease rollover test sync a rent roll to a CRM or calendar?",
        compareQuestion: "Who updates the reminder when a lease changes?",
        metric: "expired or superseded dates left on the active calendar",
      },
      {
        slug: "capital-draw-review", title: "Capital draw review", system: "Project draw ledger", alternative: "Draw spreadsheet",
        question: "How much of a project draw does the progress report support?",
        example: "Reconcile progress, retainage and earlier payments on a $500,000 project.",
        matchQuestion: "How do you match prior payments to the right project draw?",
        compareQuestion: "Can a draw spreadsheet catch one payment applied to two lines?",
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
        example: "Separate claim 274’s missing notes from an $80 payment gap on another claim.",
        matchQuestion: "Which claim and repair order does the remittance cover?",
        compareQuestion: "Can the warranty portal tell service and accounting what to do next?",
        metric: "short payments mistaken for missing documents",
      },
      {
        slug: "special-parts-arrivals", title: "Special parts arrivals", system: "Parts inventory", alternative: "Arrival notifications",
        question: "Which customers need a return visit after parts arrive?",
        example: "Two backordered mirrors arrive. Check which customer needs a return appointment.",
        matchQuestion: "What should the parts desk match before calling?",
        compareQuestion: "Does an arrival alert tell the advisor whom to call?",
        metric: "unnecessary callbacks and arrivals without a follow-up",
      },
      {
        slug: "reconditioning-delays", title: "Reconditioning delays", system: "Service order queue", alternative: "Aging dashboard",
        question: "What is holding up a used vehicle in reconditioning?",
        example: "Trace the six-day delay on stock U182 to a $420 paint estimate.",
        matchQuestion: "Which repair estimate did the manager actually approve?",
        compareQuestion: "What could a used car manager try alongside the aging dashboard?",
        metric: "vehicles assigned to the wrong delay category",
      },
      {
        slug: "aged-inventory-transfers", title: "Aged inventory transfers", system: "Dealer inventory and sales", alternative: "Inventory aging report",
        question: "Which aging vehicles warrant a store transfer review?",
        example: "Compare a sedan’s 97 days in stock with another store’s sales and a $180 move.",
        matchQuestion: "How do you count a vehicle once when it moves between dealerships?",
        compareQuestion: "Does the aging report tell you enough to justify a transfer?",
        metric: "transfer candidates based on noncomparable sales",
      },
      {
        slug: "deal-funding-follow-up", title: "Deal funding follow-up", system: "Lender status feed", alternative: "Funding checklist",
        question: "Why is a delivered deal still waiting for funding?",
        example: "Follow deal 518 through a six-day wait for funding and a request for proof of residence.",
        matchQuestion: "Which lender request is still open when updates arrive out of order?",
        compareQuestion: "Can a funding checklist handle a repeated lender request?",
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
        example: "Fit three civic projects and two résumés into a proposal cut from 12 pages to 10.",
        matchQuestion: "Which project descriptions and résumés match the latest RFQ amendment?",
        compareQuestion: "Is the writing task really what slows down an RFQ response?",
        metric: "required items omitted or unsupported in the first draft",
      },
      {
        slug: "submittal-coordination", title: "Submittal coordination", system: "Submittal register", alternative: "Submittal log",
        question: "Who should review a submittal that conflicts with the drawings?",
        example: "Trace a roof detail from sheet A5.2 to submittal 07-14 and the consultant’s reply.",
        matchQuestion: "Does the consultant’s reply cover the current submittal revision?",
        compareQuestion: "Can the submittal log distinguish two review cycles?",
        metric: "replies drafted from a superseded detail",
      },
      {
        slug: "design-scope-fees", title: "Design scope fees", system: "Staff rate sheets", alternative: "Fee spreadsheet",
        question: "How do you trace a fee change back to design hours?",
        example: "Recalculate the fee when two designers each revise their planned hours.",
        matchQuestion: "Which rate sheet applies to a change in design hours?",
        compareQuestion: "Can a fee spreadsheet isolate a change in one design phase?",
        metric: "fee lines repriced outside the requested scope",
      },
      {
        slug: "unbilled-design-work", title: "Unbilled design work", system: "Project timesheets", alternative: "Project accounting report",
        question: "How much logged work still needs a billing decision?",
        example: "Check why a phase can use 85% of its fee and still have $9,200 unbilled.",
        matchQuestion: "How do corrected time entries match the right invoice lines?",
        compareQuestion: "Can the accounting report trace unbilled hours after a correction?",
        metric: "unbilled balances that cannot be traced to a time entry",
      },
      {
        slug: "drawing-revision-review", title: "Drawing revision review", system: "Drawing and specification index", alternative: "Drawing markup software",
        question: "How do you track a discrepancy between a door schedule and a specification?",
        example: "Follow a conflicting door rating through a revised sheet and design review.",
        matchQuestion: "Which revision should another reviewer see when a drawing changes?",
        compareQuestion: "Will a marked-up drawing catch a conflict in the specification?",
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
        example: "Check what still blocks Site 17 after the two completion photos arrive.",
        matchQuestion: "Can two filenames point to the same inspection photo?",
        compareQuestion: "Can a digital form tell whether the crew supplied two different views?",
        metric: "files marked complete with missing evidence",
      },
      {
        slug: "field-ticket-billing", title: "Field ticket billing", system: "Field ticket ledger", alternative: "Ticket billing rules",
        question: "How do you reproduce the amount on a crew ticket?",
        example: "Check eight hours at $145 and see what happens when the equipment fee comes off.",
        matchQuestion: "Which rate applies to the crew ticket on the date of service?",
        compareQuestion: "Do the billing rules use the rate in effect on the service date?",
        metric: "duplicate hours or unsupported equipment charges",
      },
      {
        slug: "maintenance-meter-records", title: "Maintenance meter records", system: "Asset meter history", alternative: "Maintenance system alerts",
        question: "How do planners check a service reminder based on operating hours?",
        example: "Check whether Pump 4’s 18-hour service estimate still holds when the meter export is stale.",
        matchQuestion: "Which readings can you compare after a meter replacement?",
        compareQuestion: "Can you trust a service alert after a meter replacement?",
        metric: "reminders calculated from a stale or mismatched meter",
      },
      {
        slug: "backcharge-records", title: "Backcharge records", system: "Contract and field logs", alternative: "Backcharge register",
        question: "What evidence supports a contractor backcharge?",
        example: "Trace a $950 cleanup charge with no matching site ticket.",
        matchQuestion: "Which signed field ticket supports a deduction on this contract?",
        compareQuestion: "Can a register catch a ticket from the wrong site?",
        metric: "charges linked to unrelated field work",
      },
      {
        slug: "outage-documentation", title: "Outage documentation", system: "Maintenance document control", alternative: "Outage document checklist",
        question: "Which outage job cards are missing approved drawings?",
        example: "Identify the two cards still waiting for approved drawings in an 18-card outage pack.",
        matchQuestion: "Which drawing revision belongs on each outage job card?",
        compareQuestion: "Will a document checklist catch a newer draft replacing an approved drawing?",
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
        example: "Separate three reports of water in a lobby when one comes from another tower.",
        matchQuestion: "How do you distinguish two lobby leaks with the same room number?",
        compareQuestion: "Can routing rules group duplicate reports without merging two buildings?",
        metric: "distinct incidents incorrectly combined",
      },
      {
        slug: "vendor-visit-verification", title: "Vendor visit verification", system: "Vendor service logs", alternative: "Invoice matching spreadsheet",
        question: "How many visits does a service invoice actually document?",
        example: "Match three billed visits to two site records and identify the missing evidence.",
        matchQuestion: "How do two visits on the same day map to separate work orders?",
        compareQuestion: "Can an invoice spreadsheet distinguish two visits from two signatures?",
        metric: "unsupported visits cleared for payment",
      },
      {
        slug: "preventive-maintenance-reports", title: "Preventive maintenance reports", system: "Asset service schedule", alternative: "Maintenance system reminders",
        question: "Which scheduled services are still missing documentation?",
        example: "Check the asset tags on four air handlers to find the missing service report.",
        matchQuestion: "Does this service report cover the right air handler and maintenance cycle?",
        compareQuestion: "When are existing maintenance system reminders enough for preventive maintenance reports?",
        metric: "missing reports hidden by a prior service record",
      },
      {
        slug: "shift-handoff", title: "Shift handoff", system: "Dispatch and site logs", alternative: "Shift handoff board",
        question: "What should an evening facilities team see at handoff?",
        example: "Follow a plumbing appointment at Building C when the contractor changes the time.",
        matchQuestion: "Which contractor appointment should the next shift see?",
        compareQuestion: "When is a shared shift board enough?",
        metric: "rescheduled visits missed at shift change",
      },
      {
        slug: "service-agreement-reminders", title: "Service agreement reminders", system: "Service contract calendar", alternative: "Recurring calendar event",
        question: "How do you keep a notice date separate from a renewal date?",
        example: "Separate a June 1 notice deadline from a July 1 renewal on a sample agreement.",
        matchQuestion: "How do you keep a notice deadline separate from the renewal date?",
        compareQuestion: "Can a recurring event handle a revised notice period?",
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
        example: "Work through a 9:20 Saturday cancellation and a decline from the first group.",
        matchQuestion: "How do you match open spots to party size and waitlist order?",
        compareQuestion: "Will the booking system find the next eligible foursome?",
        metric: "offers sent for unavailable spots or out of order",
      },
      {
        slug: "golf-outing-billing", title: "Golf outing billing", system: "Event bookings and POS", alternative: "Banquet billing worksheet",
        question: "What balance remains after an outing deposit?",
        example: "Recalculate a $6,300 event bill after a second deposit of $500 posts.",
        matchQuestion: "How can the golf course verify a credited deposit?",
        compareQuestion: "Will the banquet worksheet catch a credit posted after the event?",
        metric: "deposits allocated to the wrong outing",
      },
      {
        slug: "member-cart-charges", title: "Member cart charges", system: "Member billing ledger", alternative: "Membership billing rules",
        question: "How can the club spot a duplicate cart rental?",
        example: "Review two included carts and a duplicate $48 rental ticket.",
        matchQuestion: "Which rental tickets count against a member’s monthly allowance?",
        compareQuestion: "Which existing controls can handle member cart rentals?",
        metric: "valid rental charges flagged as duplicates",
      },
      {
        slug: "rain-check-review", title: "Rain check review", system: "Closure log", alternative: "Rain check register",
        question: "Which groups qualify for a rain check after a course closure?",
        example: "Check why eight of twelve groups qualify under the club’s sample closure policy.",
        matchQuestion: "How do you link a closure to a booking that may already have a credit?",
        compareQuestion: "Can a rain check register prevent a second credit?",
        metric: "duplicate credits and eligible groups left off the list",
      },
      {
        slug: "grounds-crew-handoff", title: "Grounds crew handoff", system: "Grounds schedule", alternative: "Daily crew board",
        question: "How should a change to the first tee time reach the grounds team?",
        example: "Check the front-nine deadline for a 7 a.m. start when the tee sheet changes.",
        matchQuestion: "Which tee sheet revision should the grounds crew use?",
        compareQuestion: "Can a crew board keep up with a change to the first starting hole?",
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
        example: "Use a sample 30-day cutoff to check a 42-day-old balance before a meeting.",
        matchQuestion: "Which date tells you how old a household balance is?",
        compareQuestion: "Can the meeting checklist catch an old balance in a new download?",
        metric: "outdated statements included in meeting files",
      },
      {
        slug: "advisory-fee-exceptions", title: "Advisory fee exceptions", system: "Billing statements", alternative: "Fee audit workbook",
        question: "Which billing differences should the operations team investigate?",
        example: "Reconcile a $1,100 worksheet with a $1,175 statement in a fictional review.",
        matchQuestion: "Which fee exclusions applied to this account during the billing period?",
        compareQuestion: "Can a workbook explain a $75 fee difference after an amendment?",
        metric: "exceptions calculated with the wrong exclusion version",
      },
      {
        slug: "manager-report-review", title: "Manager report review", system: "Manager report archive", alternative: "Report review checklist",
        question: "When is a manager report missing the context needed for review?",
        example: "Trace a reported 14% drawdown to the matching manager commentary.",
        matchQuestion: "Does the manager’s explanation cover the correct share class and period?",
        compareQuestion: "When is a manager report review checklist enough?",
        metric: "commentary linked to the wrong reporting period",
      },
      {
        slug: "capital-call-records", title: "Capital call records", system: "Capital call forecast", alternative: "Cash forecast workbook",
        question: "What belongs in a cash coverage review file?",
        example: "Revisit a sample 1.4× coverage figure when a notice moves outside the period.",
        matchQuestion: "How should an amended due date change a capital call forecast?",
        compareQuestion: "Will the forecast workbook count a rescheduled call twice?",
        metric: "amended notices counted twice or in the wrong period",
      },
      {
        slug: "allocation-drift-records", title: "Allocation drift records", system: "Policy statement archive", alternative: "Portfolio system alerts",
        question: "What does a reviewer need to verify an allocation drift flag?",
        example: "Check a 6% alert against the policy in effect on the holdings date.",
        matchQuestion: "Which policy version belongs with a historical holdings snapshot?",
        compareQuestion: "Can the portfolio system reproduce an older drift alert?",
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
        example: "Investigate a kitchen’s 4% variance before attributing the gap to portion sizes.",
        matchQuestion: "How do you match a supplier pack size to the right recipe version?",
        compareQuestion: "Will the costing sheet catch a change in pack size?",
        metric: "price changes incorrectly attributed to portion size",
      },
      {
        slug: "daypart-labor-review", title: "Daypart labor review", system: "Time clock and sales", alternative: "Scheduling dashboard",
        question: "Which service period explains a restaurant’s labor variance?",
        example: "Check how $900 in labor on $3,000 in dinner sales compares with a sample 28% target.",
        matchQuestion: "What cutoff joins time clock and sales records?",
        compareQuestion: "Can the dashboard split a shift that spans lunch and dinner?",
        metric: "hours assigned to the wrong service period",
      },
      {
        slug: "menu-item-margins", title: "Menu item margins", system: "Menu mix report", alternative: "POS item report",
        question: "Which menu items need a closer look at costs and portions?",
        example: "Start with a $20 dish and $8 recipe cost, then check the effect of a discount.",
        matchQuestion: "Which recipe cost and discount belong to this item sale?",
        compareQuestion: "Can the POS report explain a margin drop on one menu item?",
        metric: "items flagged because a size or discount was misclassified",
      },
      {
        slug: "delivery-payout-checks", title: "Delivery payout checks", system: "Platform settlements", alternative: "Settlement spreadsheet",
        question: "How do you trace a delivery payout shortfall to individual orders?",
        example: "Follow a $25 refund from the order worksheet to a $1,140 bank deposit.",
        matchQuestion: "How do you tie a late refund back to its order and settlement batch?",
        compareQuestion: "Can a spreadsheet explain a deposit that is $60 short?",
        metric: "refunds counted twice and unsupported claim amounts",
      },
      {
        slug: "restaurant-unit-review", title: "Restaurant unit review", system: "Unit operating statements", alternative: "Multi-unit dashboard",
        question: "How do you check a low operating margin across restaurant locations?",
        example: "Review a restaurant’s 14% operating margin against its sample 15% threshold.",
        matchQuestion: "Can you compare two locations when only one has closed its books?",
        compareQuestion: "Does the multi-unit dashboard show comparable margins?",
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
        example: "Check how $46,000 of recorded fees compares with a $50,000 cap before an amendment.",
        matchQuestion: "Which signed fee cap applies to this phase of the matter?",
        compareQuestion: "Can a budget alert distinguish a proposed cap from an approved one?",
        metric: "budget alerts calculated against an unapproved cap",
      },
      {
        slug: "billing-lockup-review", title: "Billing lockup review", system: "Matter billing ledger", alternative: "Receivables aging report",
        question: "Where is a matter’s billing delay accumulating?",
        example: "Separate 32 unbilled days from 46 collection days in a sample matter.",
        matchQuestion: "How do you trace an incoming payment?",
        compareQuestion: "How much of a billing delay can an aging report explain?",
        metric: "settled invoices still on the follow-up list",
      },
      {
        slug: "rate-realization-review", title: "Rate realization review", system: "Time entry ledger", alternative: "Realization spreadsheet",
        question: "Why is billed time below its recorded value?",
        example: "Explain a $1,000 gap between recorded value and billed fees using the agreed rates.",
        matchQuestion: "Which agreed rate applies to each time entry on the day of the work?",
        compareQuestion: "Can a realization worksheet separate a rate change from a write-down?",
        metric: "agreed rates classified as discretionary reductions",
      },
      {
        slug: "matter-margin-review", title: "Matter margin review", system: "Staffing cost ledger", alternative: "Profitability report",
        question: "What can explain a matter margin below the firm’s review setting?",
        example: "Reconcile $13,600 of assigned costs on a $20,000 matter before reviewing a 32% margin.",
        matchQuestion: "How do you count an entry once after it changes phases?",
        compareQuestion: "Can the profitability report trace a time entry moved between phases?",
        metric: "costs counted in more than one phase",
      },
      {
        slug: "exhibit-collection", title: "Exhibit collection", system: "Exhibit checklist", alternative: "Exhibit document checklist",
        question: "Which required exhibits are still missing from a matter file?",
        example: "Check the tenth item in a sample exhibit packet with nine verified files.",
        matchQuestion: "How do you verify an exhibit with the right filename but the wrong date?",
        compareQuestion: "Can a shared checklist catch an exhibit from another matter?",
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

// Keep the original eight first. The footer, pilot kits and workbook are curated
// selections. The guide directories include every published industry.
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

export const guideIndustries = [
  ...featuredIndustries,
  ...sectors.filter(sector => !featuredIndustries.some(item => item.slug === sector.slug))
    .map(sector => ({ slug: sector.slug, name: sector.name, href: hubPath(sector), sector })),
];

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
    case "workflows": return `${topic.question} ${topic.example}`;
    case "integrations": return `${topic.matchQuestion} Check the field mapping and access limits for ${task} in a read-only pilot.`;
    case "compare": return `${topic.compareQuestion} Compare ${phrase(topic.alternative)} and brainOS on review time, errors and first-year cost.`;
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
