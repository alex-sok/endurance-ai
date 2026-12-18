// Public role descriptions inform the workflow designs. All examples are fictional.
export const constructionSources = [
  {
    "name": "Chandos · Superintendent",
    "url": "https://jobs.smartrecruiters.com/Chandos/744000166677599-superintendent"
  },
  {
    "name": "Chandos · Senior Estimator",
    "url": "https://jobs.smartrecruiters.com/Chandos/744000165122029-senior-estimator"
  },
  {
    "name": "Chandos · Senior Project Manager",
    "url": "https://jobs.smartrecruiters.com/Chandos/744000164462069-senior-project-manager"
  },
  {
    "name": "BESIX · Business Development Officer",
    "url": "https://jobs.smartrecruiters.com/BESIX/744000163816030-business-development-officer-"
  },
  {
    "name": "BESIX · Construction Director",
    "url": "https://jobs.smartrecruiters.com/BESIX/744000162658920-construction-director-marine"
  },
  {
    "name": "Turner & Townsend · Cost Manager",
    "url": "https://jobs.smartrecruiters.com/TurnerTownsend/744000166697750-cost-manager-real-estate"
  }
];

export const constructionWorkflows = [
  {
    "id": "cn-field-log",
    "name": "Daily Field Report",
    "team": "Operations",
    "description": "Summarize crew hours, deliveries and delays.",
    "trigger": "Shift end",
    "systems": "Daily logs and timecards",
    "steps": [
      "Group crews by trade",
      "Check delivery tickets",
      "Flag lost hours"
    ],
    "example": "Six electricians logged 48 hours. A late lift delayed conduit work two hours.",
    "output": "Daily site report",
    "approval": "Superintendent signs the daily record."
  },
  {
    "id": "cn-lookahead",
    "name": "Three-Week Lookahead",
    "team": "Operations",
    "description": "Find constraints before trades arrive.",
    "trigger": "Weekly planning meeting",
    "systems": "Schedule and procurement log",
    "steps": [
      "Select upcoming tasks",
      "Check prerequisites",
      "Assign blockers"
    ],
    "example": "Ceiling installation starts Monday. The inspection is still unbooked.",
    "output": "Constraint register",
    "approval": "Superintendent confirms sequencing."
  },
  {
    "id": "cn-rfi",
    "name": "RFI Desk",
    "team": "Operations",
    "description": "Connect field questions to drawing revisions.",
    "trigger": "New field question",
    "systems": "Drawing register and field notes",
    "steps": [
      "Locate sheet",
      "Compare revisions",
      "Draft clarification"
    ],
    "example": "Opening dimensions on A4.1 differ from S2.3. Request one coordinated dimension.",
    "output": "Draft RFI with sheet references",
    "approval": "Project manager authorizes issue."
  },
  {
    "id": "cn-submittals",
    "name": "Submittal Follow-Up",
    "team": "Operations",
    "description": "Work back from required delivery dates.",
    "trigger": "Submittal status changes",
    "systems": "Submittal register and purchase orders",
    "steps": [
      "Check review status",
      "Subtract lead time",
      "Flag late approvals"
    ],
    "example": "A six-week window package due June 12 needs approval by May 1.",
    "output": "Submittal priority list",
    "approval": "Coordinator checks dates before contacting designers."
  },
  {
    "id": "cn-delivery",
    "name": "Material Receiving",
    "team": "Operations",
    "description": "Compare signed delivery slips to purchase orders.",
    "trigger": "New delivery ticket",
    "systems": "Receiving log and purchase orders",
    "steps": [
      "Match order",
      "Count received units",
      "Record shortages"
    ],
    "example": "PO 412 lists 80 panels. Receiving counted 76, leaving four outstanding.",
    "output": "Delivery discrepancy report",
    "approval": "Site lead verifies count before accepting delivery."
  },
  {
    "id": "cn-changes",
    "name": "Field Change Notice",
    "team": "Operations",
    "description": "Capture out-of-scope work before pricing.",
    "trigger": "New site directive",
    "systems": "Field reports and contracts",
    "steps": [
      "Identify changed scope",
      "Gather labor records",
      "Check notice terms"
    ],
    "example": "Directive 18 adds two wall openings. The contract calls for written notice within five days.",
    "output": "Draft change notice",
    "approval": "Project manager approves notice before issue."
  },
  {
    "id": "cn-punch",
    "name": "Punch List Routing",
    "team": "Operations",
    "description": "Assign walkthrough deficiencies to the right trade.",
    "trigger": "Owner walkthrough",
    "systems": "Inspection notes and subcontract scopes",
    "steps": [
      "Group defects by room",
      "Identify responsible trades",
      "Set reinspection dates"
    ],
    "example": "Level 2 has six paint defects and two missing door stops.",
    "output": "Trade-specific punch lists",
    "approval": "Superintendent validates corrections before closure."
  },
  {
    "id": "cn-closeout",
    "name": "Closeout Packs",
    "team": "Operations",
    "description": "Collect turnover documents from subcontractors.",
    "trigger": "Substantial completion",
    "systems": "Contract checklist and document repository",
    "steps": [
      "Read turnover terms",
      "Match submitted files",
      "List gaps"
    ],
    "example": "Building B still needs the roof warranty and two as-built sheets.",
    "output": "Indexed turnover package",
    "approval": "Project manager approves owner delivery."
  },
  {
    "id": "cn-bid-triage",
    "name": "Bid Intake & Go/No-Go",
    "team": "Sales",
    "description": "Screen invitations for fit, capacity and deadlines.",
    "trigger": "New invitation to bid",
    "systems": "Bid inbox and estimating calendar",
    "steps": [
      "Read submission rules",
      "Check team capacity",
      "Flag conflicts"
    ],
    "example": "The library bid closes May 8. A mandatory April 24 walkthrough conflicts with another site visit.",
    "output": "Bid decision brief",
    "approval": "Preconstruction lead decides whether to pursue."
  },
  {
    "id": "cn-pipeline",
    "name": "Opportunity Pipeline",
    "team": "Sales",
    "description": "Track client relationships and upcoming tenders.",
    "trigger": "Weekly pursuit review",
    "systems": "CRM and tender notices",
    "steps": [
      "Match owner records",
      "Check expected dates",
      "Assign next contact"
    ],
    "example": "Two school renovations enter procurement in June. One lacks a relationship owner.",
    "output": "Pursuit follow-up list",
    "approval": "Business development director approves outreach."
  },
  {
    "id": "cn-prequal",
    "name": "Owner Prequalification",
    "team": "Sales",
    "description": "Check eligibility before committing estimating hours.",
    "trigger": "New qualification request",
    "systems": "Owner questionnaire and credentials",
    "steps": [
      "Extract criteria",
      "Match credentials",
      "Request missing records"
    ],
    "example": "The owner requests three hospital references. Two have current contact details.",
    "output": "Qualification checklist",
    "approval": "Pursuit lead verifies statements before submission."
  },
  {
    "id": "cn-scope",
    "name": "Trade Scope Matrix",
    "team": "Sales",
    "description": "Find uncovered work between bid packages.",
    "trigger": "New specification issue",
    "systems": "Plans and specifications",
    "steps": [
      "Index scopes",
      "Match trade packages",
      "Flag gaps"
    ],
    "example": "Neither glazing nor masonry includes perimeter sealant at 42 windows.",
    "output": "Scope responsibility matrix",
    "approval": "Chief estimator assigns disputed scope."
  },
  {
    "id": "cn-addenda",
    "name": "Spec & Addenda Review",
    "team": "Sales",
    "description": "Show revisions that change quantities or deadlines.",
    "trigger": "New addendum",
    "systems": "Bid documents and takeoffs",
    "steps": [
      "Compare revisions",
      "Identify affected scopes",
      "Update quantities"
    ],
    "example": "Addendum 3 increases hardware from 42 to 48 sets. Reprice six sets.",
    "output": "Estimate revision log",
    "approval": "Estimator accepts each revision."
  },
  {
    "id": "cn-leveling",
    "name": "Subcontractor Bid Leveling",
    "team": "Sales",
    "description": "Compare trade quotes on equivalent scope.",
    "trigger": "Trade pricing received",
    "systems": "Trade quotes and scope matrix",
    "steps": [
      "Normalize alternates",
      "Add excluded items",
      "Compare totals"
    ],
    "example": "A $94,000 quote excludes $8,000 of lifts. The $100,000 inclusive quote is $2,000 lower.",
    "output": "Leveled bid comparison",
    "approval": "Chief estimator selects the proposed trade."
  },
  {
    "id": "cn-proposal",
    "name": "Proposal Compliance",
    "team": "Sales",
    "description": "Check the submission package against owner instructions.",
    "trigger": "Final bid review",
    "systems": "Tender instructions and proposal files",
    "steps": [
      "Extract requirements",
      "Verify attachments",
      "List omissions"
    ],
    "example": "The pricing form is signed but the bid bond is absent.",
    "output": "Submission checklist",
    "approval": "Authorized signatory releases the bid."
  },
  {
    "id": "cn-wip-close",
    "name": "WIP Schedules",
    "team": "Finance",
    "description": "Compare earned revenue with cumulative billing by job.",
    "trigger": "Month-end close",
    "systems": "Job cost ledger and progress billings",
    "steps": [
      "Check forecast cost",
      "Compute earned revenue",
      "Compare billed amounts"
    ],
    "example": "At 68% complete a $150,000 job has earned $102,000. Billing of $90,000 leaves $12,000 underbilled.",
    "output": "Work-in-progress schedule",
    "approval": "Controller validates estimates and any journal entries."
  },
  {
    "id": "cn-change-orders",
    "name": "Change Order Tracker",
    "team": "Finance",
    "description": "Reconcile approved scope changes to contracts and draws.",
    "trigger": "Owner approves a change",
    "systems": "Change register and billing schedule",
    "steps": [
      "Verify signed changes",
      "Update contract bridge",
      "Find unbilled changes"
    ],
    "example": "CO 17 adds $8,400 of conduit. The signed amount is missing from the current draw.",
    "output": "Change order reconciliation",
    "approval": "Project manager and controller approve billing changes."
  },
  {
    "id": "cn-pay-apps",
    "name": "Pay Applications & Retainage",
    "team": "Finance",
    "description": "Prepare a progress claim from completed work.",
    "trigger": "Monthly draw cutoff",
    "systems": "Schedule of values and billing ledger",
    "steps": [
      "Update progress",
      "Subtract prior claims",
      "Apply retention"
    ],
    "example": "This month’s $80,000 progress less 5% retainage leaves $76,000 due.",
    "output": "Draft payment application",
    "approval": "Project executive certifies quantities before submission."
  },
  {
    "id": "cn-subpay",
    "name": "Subcontractor Pay Review",
    "team": "Finance",
    "description": "Check trade invoices against approved progress.",
    "trigger": "Trade pay request",
    "systems": "Subcontracts and site reports",
    "steps": [
      "Verify contract balance",
      "Compare progress",
      "Check releases"
    ],
    "example": "The drywall contractor claims 80% complete. Site records support 70%.",
    "output": "Pay request exceptions",
    "approval": "Project manager resolves variances before payment."
  },
  {
    "id": "cn-labor",
    "name": "Labor Cost Alerts",
    "team": "Finance",
    "description": "Spot crews spending hours ahead of progress.",
    "trigger": "Weekly timecard close",
    "systems": "Payroll and cost codes",
    "steps": [
      "Allocate hours",
      "Compare production",
      "Flag overspend"
    ],
    "example": "Framing used 900 of 1,000 hours at 65% completion.",
    "output": "Labor variance report",
    "approval": "Superintendent checks coding and recovery options."
  },
  {
    "id": "cn-cash",
    "name": "Project Collections",
    "team": "Finance",
    "description": "Prioritize overdue draws and missing evidence.",
    "trigger": "Weekly receivables review",
    "systems": "Receivables and owner correspondence",
    "steps": [
      "Age draws",
      "Match payment promises",
      "Collect missing backup"
    ],
    "example": "Draw 5 is 14 days late. The owner requested an updated waiver.",
    "output": "Collection action list",
    "approval": "Project accountant approves correspondence."
  },
  {
    "id": "cn-margin",
    "name": "Margin Fade Review",
    "team": "Executive",
    "description": "Explain changes in forecast profit across jobs.",
    "trigger": "Forecast refresh",
    "systems": "Job forecasts and change register",
    "steps": [
      "Compare forecasts",
      "Trace cost movements",
      "Rank exposures"
    ],
    "example": "Projected margin fell from 14% to 11% on a $4M job, a $120,000 decline.",
    "output": "Portfolio margin bridge",
    "approval": "Construction director reviews corrective plans."
  },
  {
    "id": "cn-backlog",
    "name": "Backlog & Staffing",
    "team": "Executive",
    "description": "Compare awarded work with leadership capacity.",
    "trigger": "Contract award",
    "systems": "Backlog and staffing plans",
    "steps": [
      "Select signed jobs",
      "Map start dates",
      "Identify overlaps"
    ],
    "example": "Three June starts need superintendents. Two leads are available.",
    "output": "Staffing decision brief",
    "approval": "Operations director approves assignments."
  },
  {
    "id": "cn-schedule",
    "name": "Schedule Recovery Review",
    "team": "Executive",
    "description": "Surface delays affecting contractual milestones.",
    "trigger": "Schedule revision",
    "systems": "Baseline schedules and site logs",
    "steps": [
      "Compare milestone dates",
      "Trace dependencies",
      "Summarize options"
    ],
    "example": "A seven-day steel delay consumes four days of float. Turnover is now three days exposed.",
    "output": "Milestone risk brief",
    "approval": "Project executive selects a recovery plan."
  },
  {
    "id": "cn-liquidity",
    "name": "Cash Outlook",
    "team": "Executive",
    "description": "Identify weeks when commitments exceed expected receipts.",
    "trigger": "Weekly treasury meeting",
    "systems": "Receivables, payroll and payables",
    "steps": [
      "Time expected receipts",
      "Schedule obligations",
      "Calculate cash gap"
    ],
    "example": "Week 3 includes $420,000 due and $350,000 expected in collections. Net outflow is $70,000.",
    "output": "Rolling cash forecast",
    "approval": "Finance director approves funding decisions."
  }
];
