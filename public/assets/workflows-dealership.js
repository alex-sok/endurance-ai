// Public role descriptions inform the workflow designs. All examples are fictional.
export const dealershipSources = [
  {
    "name": "Sonic Automotive · Sales Consultant",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000166740054-automotive-sales-consultant-dave-smith-motors-kellogg-id"
  },
  {
    "name": "Sonic Automotive · Warranty Admin Manager",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000166737079-warranty-admin-manager-lone-star-chevrolet"
  },
  {
    "name": "Sonic Automotive · Service Advisor",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000166535490-service-advisor-bmw-of-west-houston"
  },
  {
    "name": "Sonic Automotive · Assistant Controller",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000164417529-assistant-controller-lexus-honda-of-serramonte"
  },
  {
    "name": "Sonic Automotive · Finance Manager",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000163777779-finance-manager-poway-honda"
  },
  {
    "name": "Sonic Automotive · Used Car Sales Manager",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000160915609-used-car-sales-manager-bmw-of-fairfax"
  },
  {
    "name": "Sonic Automotive · Sales Manager",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000166275850-automotive-sales-manager"
  },
  {
    "name": "Sonic Automotive · Shared Services Accountant",
    "url": "https://jobs.smartrecruiters.com/SonicAutomotive/744000153023865-shared-services-accountant"
  }
];

export const dealershipWorkflows = [
  {
    "id": "ad-warranty-rate",
    "name": "Warranty Retail Rate Filing",
    "team": "Fixed Operations",
    "description": "Calculate your retail labor rate and parts markup under your state's law and prepare the submission to your manufacturer.",
    "trigger": "Annual review or a qualifying repair order sample is ready",
    "systems": "DMS repair orders, parts sales and state statute rules",
    "steps": [
      "Select qualifying customer pay repair orders.",
      "Calculate the retail labor rate and parts markup.",
      "Prepare the manufacturer submission."
    ],
    "example": "The sample supports a $28 per hour warranty labor rate increase, worth about $96,000 a year.",
    "output": "A warranty rate submission for the manufacturer",
    "approval": "The fixed ops director approves the filing."
  },
  {
    "id": "ad-warranty-audit",
    "name": "Warranty Audit Defense",
    "team": "Fixed Operations",
    "description": "Score each warranty claim for audit risk before submission and assemble the defense file when the manufacturer's auditor arrives.",
    "trigger": "A warranty claim is ready or an audit notice arrives",
    "systems": "DMS repair orders, warranty claims and technician punch times",
    "steps": [
      "Score claims for documentation risk.",
      "Fix missing story lines and punch times before submission.",
      "Assemble the audit defense file."
    ],
    "example": "Eleven of 240 claims flag for missing cause lines. Fixing them protects about $8,400.",
    "output": "An audit response package for the manufacturer",
    "approval": "The warranty administrator reviews flagged claims."
  },
  {
    "id": "ad-floorplan-audit",
    "name": "Floorplan Audit Defense & Renewal",
    "team": "Accounting",
    "description": "Reconcile inventory to the floorplan on demand and produce the audit response and annual line renewal package for your floorplan lender.",
    "trigger": "A floorplan audit or line renewal",
    "systems": "DMS inventory, floorplan statements and lot check data",
    "steps": [
      "Reconcile units on the floorplan to inventory.",
      "Flag sold-not-paid units and aging.",
      "Assemble the audit response and renewal package."
    ],
    "example": "Two units sold more than 5 days ago remain unpaid. Payoff is $61,000.",
    "output": "An audit-ready reconciliation and renewal package for the floorplan lender",
    "approval": "The controller approves the package."
  },
  {
    "id": "ad-loaner-reimbursement",
    "name": "Loaner Fleet & OEM Reimbursement",
    "team": "Service",
    "description": "Claim manufacturer loaner and rental reimbursement for eligible warranty repairs and track the loaner fleet for the OEM program.",
    "trigger": "A warranty repair with a loaner closes",
    "systems": "DMS repair orders, loaner agreements and OEM program rules",
    "steps": [
      "Match each loaner agreement to an eligible warranty repair.",
      "Calculate reimbursable days under program rules.",
      "Prepare the reimbursement claim."
    ],
    "example": "Thirty-one loaner days are eligible this month, worth $1,395 in reimbursement.",
    "output": "Reimbursement claims for the manufacturer",
    "approval": "The service manager approves each claim."
  },
  {
    "id": "ad-sale-package",
    "name": "Dealership Sale Package",
    "team": "Executive",
    "description": "Build the buyer-ready book for prospective buyers and their advisors: adjusted EBITDA with add-backs, blue sky support, store trends, fixed ops profile and real estate summary.",
    "trigger": "The dealer principal decides to explore a sale",
    "systems": "Financial statements, DMS reports and real estate records",
    "steps": [
      "Normalize EBITDA and document add-backs.",
      "Summarize store trends, fixed ops and real estate.",
      "Assemble the confidential sale book."
    ],
    "example": "Adjusted EBITDA is $4.2M after $380,000 of documented add-backs.",
    "output": "A confidential sale book for prospective buyers",
    "approval": "The dealer principal approves release to each buyer."
  },
  {
    "id": "ad-parts-return",
    "name": "Parts Return Allowance",
    "team": "Parts",
    "description": "Use the manufacturer's parts return allowance before it expires by identifying eligible obsolete stock and preparing the return for the OEM.",
    "trigger": "A return window opens",
    "systems": "Parts inventory, sales history and OEM return rules",
    "steps": [
      "Identify eligible slow-moving parts.",
      "Calculate the allowance and select parts to return.",
      "Prepare the return list for the manufacturer."
    ],
    "example": "$22,300 of obsolete stock qualifies within this quarter's $25,000 allowance.",
    "output": "A parts return submission for the manufacturer",
    "approval": "The parts manager approves the return list."
  },
  {
    "id": "ad-appointments",
    "name": "Service Appointment Prep",
    "team": "Operations",
    "description": "Match booked work to technician capacity and parts.",
    "trigger": "Next-day appointment review",
    "systems": "Service scheduler and parts inventory",
    "steps": [
      "Read repair requests",
      "Check parts availability",
      "Flag booking conflicts"
    ],
    "example": "Tuesday has five brake jobs and four available kits. Confirm the fifth delivery.",
    "output": "Appointment readiness list",
    "approval": "Service advisor confirms schedule changes."
  },
  {
    "id": "ad-repair-order",
    "name": "Repair Order Intake",
    "team": "Operations",
    "description": "Translate customer concerns into clear technician notes.",
    "trigger": "Vehicle check-in",
    "systems": "Service history and intake notes",
    "steps": [
      "Check prior visits",
      "Record symptoms",
      "List open questions"
    ],
    "example": "A vibration returns above 55 mph after a tire replacement. Confirm when it began.",
    "output": "Draft repair order",
    "approval": "Advisor confirms concerns and customer authorization."
  },
  {
    "id": "ad-estimates",
    "name": "Service Estimate Review",
    "team": "Operations",
    "description": "Combine technician recommendations into an itemized quote.",
    "trigger": "Inspection completed",
    "systems": "Technician notes and parts pricing",
    "steps": [
      "Match labor operations",
      "Price required parts",
      "Separate optional work"
    ],
    "example": "Front pads cost $140 plus $210 labor. The estimate totals $350 before tax.",
    "output": "Itemized estimate",
    "approval": "Customer authorizes work through the advisor."
  },
  {
    "id": "ad-parts",
    "name": "Parts Special Orders",
    "team": "Operations",
    "description": "Connect arriving parts to waiting repair orders.",
    "trigger": "Parts receipt",
    "systems": "Parts inventory and open repair orders",
    "steps": [
      "Read shipment",
      "Match waiting jobs",
      "Queue appointments"
    ],
    "example": "Two backordered mirrors arrived. One customer has no return appointment.",
    "output": "Parts arrival queue",
    "approval": "Parts lead verifies fitment before release."
  },
  {
    "id": "ad-warranty",
    "name": "Warranty Recovery",
    "team": "Operations",
    "description": "Track incomplete claims and reconcile manufacturer payments.",
    "trigger": "Claim rejection or remittance",
    "systems": "Warranty portal and repair orders",
    "steps": [
      "Read claim status",
      "Check supporting records",
      "Compare remittance"
    ],
    "example": "Claim 274 lacks a technician narrative. A separate $690 claim paid $610.",
    "output": "Resubmission and short-pay list",
    "approval": "Warranty manager approves resubmission."
  },
  {
    "id": "ad-reconditioning",
    "name": "Reconditioning Queue",
    "team": "Operations",
    "description": "Track vehicles from acquisition to retail readiness.",
    "trigger": "Used vehicle intake",
    "systems": "Inventory and service orders",
    "steps": [
      "Identify required work",
      "Check outstanding approvals",
      "Rank days waiting"
    ],
    "example": "Stock U182 has waited six days for a $420 paint estimate approval.",
    "output": "Reconditioning delay report",
    "approval": "Used car manager authorizes repair spend."
  },
  {
    "id": "ad-delivery",
    "name": "Vehicle Delivery Checklist",
    "team": "Operations",
    "description": "Catch missing items before a customer pickup.",
    "trigger": "Delivery scheduled",
    "systems": "Deal jacket and delivery calendar",
    "steps": [
      "Check paperwork",
      "Verify promised accessories",
      "Confirm vehicle readiness"
    ],
    "example": "The 4 PM pickup has signed papers. The promised second key is missing.",
    "output": "Pickup readiness sheet",
    "approval": "Delivery specialist verifies handoff."
  },
  {
    "id": "ad-lead-response",
    "name": "Lead Response Desk",
    "team": "Sales",
    "description": "Prepare a vehicle-specific answer to a new inquiry.",
    "trigger": "New internet lead",
    "systems": "CRM and live inventory",
    "steps": [
      "Read vehicle request",
      "Confirm stock status",
      "Draft an appointment offer"
    ],
    "example": "The requested blue SUV sold. A matching trim in silver is available for Thursday’s test drive.",
    "output": "Draft lead reply",
    "approval": "Sales consultant verifies availability and approves sending."
  },
  {
    "id": "ad-showroom",
    "name": "Showroom Follow-Up",
    "team": "Sales",
    "description": "Recover missed appointments without duplicate outreach.",
    "trigger": "Missed test drive",
    "systems": "CRM and appointment calendar",
    "steps": [
      "Check attendance",
      "Exclude rebooked visits",
      "Suggest new slots"
    ],
    "example": "Of seven missed appointments, two rebooked. Five need follow-up.",
    "output": "Rescheduling queue",
    "approval": "Sales lead checks contact permissions."
  },
  {
    "id": "ad-trade",
    "name": "Trade Appraisal Review",
    "team": "Sales",
    "description": "Compare trade offers with expected retail costs.",
    "trigger": "New trade appraisal",
    "systems": "Appraisal tool and sales history",
    "steps": [
      "Find comparable units",
      "Deduct estimated costs",
      "Check target margin"
    ],
    "example": "At $24,000 retail, $1,500 reconditioning and $2,000 target gross leave $20,500 for the trade.",
    "output": "Trade valuation worksheet",
    "approval": "Used car manager sets the offer."
  },
  {
    "id": "ad-aged-inventory",
    "name": "Aged Inventory Transfers",
    "team": "Sales",
    "description": "Find slow stock that may sell faster at another store.",
    "trigger": "Weekly aging review",
    "systems": "Dealer inventory and retail sales",
    "steps": [
      "Select aged vehicles",
      "Compare model turnover",
      "Estimate transfer cost"
    ],
    "example": "A sedan has sat for 97 days. The south store averages 23 days for that model. Transport costs $180.",
    "output": "Interstore transfer shortlist",
    "approval": "Both store managers approve the move."
  },
  {
    "id": "ad-merchandising",
    "name": "Listing Quality Check",
    "team": "Sales",
    "description": "Find missing photos and inconsistent vehicle details.",
    "trigger": "Vehicle listed for sale",
    "systems": "Inventory and website listings",
    "steps": [
      "Match stock IDs",
      "Compare price and trim",
      "Check photo count"
    ],
    "example": "Stock U240 shows the wrong trim online and lacks interior photos.",
    "output": "Listing corrections",
    "approval": "Inventory coordinator approves publication."
  },
  {
    "id": "ad-declined-service",
    "name": "Declined Service Recovery",
    "team": "Sales",
    "description": "Find deferred repairs that still need follow-up.",
    "trigger": "Weekly service review",
    "systems": "Repair history and CRM",
    "steps": [
      "Find declined estimates",
      "Exclude completed work",
      "Draft reminders"
    ],
    "example": "The customer deferred $380 of tire work last month. No return visit is booked.",
    "output": "Service outreach queue",
    "approval": "Advisor verifies consent before contact."
  },
  {
    "id": "ad-lease",
    "name": "Lease Maturity Outreach",
    "team": "Sales",
    "description": "Prepare upcoming lease returns for the sales team.",
    "trigger": "Monthly maturity review",
    "systems": "Lease schedules and CRM",
    "steps": [
      "Select upcoming returns",
      "Check contact history",
      "Assign follow-up"
    ],
    "example": "Nine leases end in 60 days. Three customers already have return appointments.",
    "output": "Lease return pipeline",
    "approval": "Sales manager approves outreach assignments."
  },
  {
    "id": "ad-funding",
    "name": "Deal Funding Desk",
    "team": "Finance",
    "description": "Find missing documents on unfunded contracts.",
    "trigger": "Daily funding review",
    "systems": "Lender status and dealer management",
    "steps": [
      "Age contracts",
      "Read lender conditions",
      "List missing items"
    ],
    "example": "Deal 518 has waited six days for funding. The lender requests proof of residence.",
    "output": "Funding exception queue",
    "approval": "Finance manager checks documents before submission."
  },
  {
    "id": "ad-jacket",
    "name": "Deal Jacket & Posting Review",
    "team": "Finance",
    "description": "Match signed terms to ledger postings.",
    "trigger": "Deal posted",
    "systems": "Deal jackets and accounting",
    "steps": [
      "Read signed amounts",
      "Match ledger entries",
      "Flag differences"
    ],
    "example": "The buyer’s order lists a $2,000 deposit. Only $1,500 posted.",
    "output": "Posting correction sheet",
    "approval": "Controller approves corrections."
  },
  {
    "id": "ad-payroll-audit",
    "name": "Dealership Pay Plans",
    "team": "Finance",
    "description": "Recalculate commissions and check splits, bonuses and chargebacks.",
    "trigger": "Payroll cutoff",
    "systems": "Pay plans, deal ledger and payroll",
    "steps": [
      "Verify eligible gross",
      "Apply plan rules",
      "Compare proposed pay"
    ],
    "example": "Eligible gross of $3,000 at 20% plus a $100 bonus earns $700. Payroll shows $800.",
    "output": "Commission audit statement",
    "approval": "Payroll lead resolves exceptions before release."
  },
  {
    "id": "ad-cancellations",
    "name": "F&I Cancellation & Chargeback Desk",
    "team": "Finance",
    "description": "Track canceled products through refunds and reversals.",
    "trigger": "Product cancellation notice",
    "systems": "Provider statements and finance contracts",
    "steps": [
      "Verify cancellation date",
      "Calculate expected credit",
      "Match posted reversal"
    ],
    "example": "A $640 service plan refund remains open 24 days after cancellation.",
    "output": "Refund and chargeback log",
    "approval": "Finance manager approves refund instructions."
  },
  {
    "id": "ad-oem",
    "name": "OEM Statement Reconciliation",
    "team": "Finance",
    "description": "Reconcile factory incentives against eligible deliveries.",
    "trigger": "Manufacturer statement received",
    "systems": "Factory statements and sales records",
    "steps": [
      "Read program terms",
      "Match vehicle IDs",
      "List missing credits"
    ],
    "example": "Two eligible deliveries lack $500 incentives each. Review $1,000 outstanding.",
    "output": "Incentive recovery schedule",
    "approval": "Controller signs off on factory claims."
  },
  {
    "id": "ad-cash",
    "name": "Deposit Reconciliation",
    "team": "Finance",
    "description": "Trace daily receipts from cashier batches to bank deposits.",
    "trigger": "Bank deposit posted",
    "systems": "Cashier batches and bank feeds",
    "steps": [
      "Group receipts by store",
      "Match settlement totals",
      "Trace differences"
    ],
    "example": "Card receipts total $9,200. A $9,050 settlement and $150 fees reconcile.",
    "output": "Daily cash reconciliation",
    "approval": "Accounting lead approves adjustments."
  },
  {
    "id": "ad-close",
    "name": "Store Close Checklist",
    "team": "Finance",
    "description": "Consolidate unresolved ledger schedules by rooftop.",
    "trigger": "Month-end cutoff",
    "systems": "General ledger and accounting schedules",
    "steps": [
      "Collect store schedules",
      "Identify stale balances",
      "Assign exceptions"
    ],
    "example": "Four stores submitted close packs. The fifth has three open clearing items.",
    "output": "Store close status",
    "approval": "Group controller approves close."
  },
  {
    "id": "ad-forecast",
    "name": "Sales & Gross Forecast",
    "team": "Executive",
    "description": "Compare projected store performance with monthly targets.",
    "trigger": "Daily management review",
    "systems": "Sales reports and store budgets",
    "steps": [
      "Measure selling pace",
      "Project month-end gross",
      "Compare targets"
    ],
    "example": "At eight deliveries per day across 25 selling days, the store projects 200 units against 215 planned.",
    "output": "Store forecast brief",
    "approval": "General manager reviews target changes."
  },
  {
    "id": "ad-portfolio",
    "name": "Rooftop Performance Review",
    "team": "Executive",
    "description": "Compare operating profit across stores on a consistent basis.",
    "trigger": "Monthly group review",
    "systems": "Store statements and management reports",
    "steps": [
      "Align departments",
      "Separate one-time costs",
      "Rank variances"
    ],
    "example": "East reported $92,000 profit including a $15,000 relocation charge. Adjusted profit is $107,000.",
    "output": "Group operating comparison",
    "approval": "Group CFO approves adjustments."
  },
  {
    "id": "ad-coaching",
    "name": "Sales Coaching Priorities",
    "team": "Executive",
    "description": "Identify conversion gaps for manager check-ins.",
    "trigger": "Weekly sales meeting",
    "systems": "CRM and retail deliveries",
    "steps": [
      "Count showroom visits",
      "Match completed sales",
      "Compare conversion rates"
    ],
    "example": "The team closed 12 of 60 visits, 20% against a 25% target. Review missed follow-ups.",
    "output": "Manager coaching agenda",
    "approval": "Sales director decides coaching priorities."
  },
  {
    "id": "ad-mix",
    "name": "Inventory Purchase Plan",
    "team": "Executive",
    "description": "Compare stock on hand with expected retail demand.",
    "trigger": "Monthly allocation review",
    "systems": "Inventory, inbound orders and forecasts",
    "steps": [
      "Forecast unit demand",
      "Count incoming vehicles",
      "Estimate supply gaps"
    ],
    "example": "Next month’s forecast is 45 SUVs. With 23 on hand and 14 inbound, the gap is eight.",
    "output": "Acquisition plan by model",
    "approval": "Dealer principal approves purchase limits."
  }
];
