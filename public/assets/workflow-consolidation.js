// A group is one operational workflow. The first ID remains public and keeps its sample runner.
// Secondary names remain searchable and their IDs resolve to the current workflow.
export const workflowGroups = [
  {
    ids:['re-deal-screen-underwrite-ic','re-broker-intake','acquisition','re-bid-ceiling'],
    name:'Broker Intake to IC Memo',
    description:'Turn broker submissions into deal records, screen against the fund mandate, and generate underwriting and IC drafts for qualifying deals.',
    trigger:'A broker email or revised offering package arrives, or the team reviews the inbox on schedule.',
    systems:'Broker email, offering memoranda, CRM, rent rolls, T12, debt assumptions and underwriting model',
    steps:[
      'Extract the deal and attachments, match duplicate and revised submissions to the same property, and retain the newest package with its source.',
      'Apply the buy box to the unique deals. Record missing information and explicit pass reasons.',
      'Recast operating income, size debt, and test price and downside coverage for qualifying deals.',
      'Prepare the IC memo and queue it for the acquisitions lead. Hold an incomplete package for follow-up.'
    ],
    example:'Fourteen emails resolve to twelve unique deals. Seven pass the mandate, four are passed on, and one is held for missing information.',
    output:'Deduplicated deal register, pass reasons, draft underwriting and source-linked IC memos',
    approval:'The acquisitions lead validates the underwriting before it goes to committee.'
  },
  {
    ids:['re-diligence','diligence','sponsor'],
    name:'Deal & Sponsor Due Diligence',
    description:'Track property diligence, sponsor checks, evidence gaps, and closing conditions in one review queue.',
    steps:[
      'Build legal, financial, physical, environmental, insurance, sponsor, and closing workstreams from the deal terms.',
      'Match data-room files to their requests and verify sponsor information from documented sources.',
      'Flag discrepancies, missing evidence and unresolved conditions. Draft follow-up for the assigned reviewers.'
    ],
    output:'Owner-assigned diligence register, sponsor brief and open closing conditions'
  },
  {
    ids:['re-income-bridge','re-lease-abstract','lease-audit'],
    name:'Lease, Rent Roll & T12 Review',
    description:'Tie signed lease terms to the rent roll and financial records, then produce a traceable recurring NOI bridge.',
    steps:[
      'Abstract signed leases and amendments. Capture option dates, escalations, rent concessions, and recovery caps.',
      'Tie contractual rent and recoveries to the rent roll and compare collections and operating statements.',
      'Reconcile vacancy, credits, and bad debt. Flag unresolved discrepancies and draft the normalized income bridge.'
    ],
    output:'Clause-linked abstracts, rent-roll exceptions and a recurring NOI bridge'
  },
  {
    ids:['re-closing','closing'],
    name:'Acquisition Closing & Settlement',
    description:'Track acquisition closing conditions and reconcile the settlement statement before funding.',
    steps:[
      'Assign closing conditions, deadlines, funds, and documents to owners.',
      'Tie purchase price, deposits, prorations and invoices to signed terms, then reconcile the funding requirement.',
      'Route unresolved exceptions to counsel and finance. Assemble the final closing package and key handoffs.'
    ],
    output:'Closing checklist, settlement reconciliation and final closing package'
  },
  {
    ids:['re-compliance-calendar','portfolio'],
    name:'Portfolio Compliance Calendar',
    description:'Maintain one forward calendar for entity, insurance, tax, lender and investor obligations, with reminders and evidence tracking.',
    systems:'Entity and tax registers, insurance policies, loan agreements, lease abstracts, approved calendar and document archive'
  },
  {
    ids:['re-budget-variance','property-close'],
    name:'Property Close & Budget Variance',
    description:'Validate the property manager’s close, explain material variances, and assign operating follow-up.',
    steps:['Tie ledger and property manager reports to the approved close package.',
      'Bridge actual NOI to budget and separate timing items from recurring performance.',
      'Collect owner explanations, record next actions and flag unresolved items before publishing.'],
    output:'Close review, NOI variance bridge and assigned actions'
  },
  {
    ids:['re-covenants','debt'],
    name:'Debt Covenants & Cash Traps',
    description:'Test actual and forecast lender covenants, then flag potential cash traps and reporting exceptions.',
    steps:['Apply lender-defined income, debt service and measurement periods.',
      'Calculate actual and projected covenant ratios, reserves, and cash-trap triggers.',
      'Flag headroom and potential breaches, and assemble the evidence for treasury review.']
  },
  {
    ids:['lg-prospect-lanes','lg-discovery'],
    name:'Shipper Prospecting & Discovery',
    description:'Identify shippers that fit the network, then prepare the first conversation and qualify the opportunity.',
    steps:['Cross-check target shippers against core lanes, equipment, freight profile and existing accounts.',
      'Build a discovery brief and capture volumes, service expectations, buyer contacts and decision dates.',
      'Log qualified opportunities and draft the next action for the account owner.']
  },
  {
    ids:['lg-capacity-match','lg-carrier-falloff'],
    name:'Carrier Coverage & Recovery',
    description:'Rank qualified carriers for uncovered loads and re-cover loads when a carrier falls off.',
    steps:['Check the load, appointments, equipment, and the current carrier commitment.',
      'Rank eligible replacement or first-assignment options using lane history, performance and current availability.',
      'Draft an updated coverage plan and alert dispatch to pricing or service changes.']
  },
  {
    ids:['lg-award-launch','lg-rate-loading'],
    name:'Awarded Lanes & Rate Activation',
    description:'Turn award notices into verified customer rates and lane rules before the first shipment.',
    steps:['Extract awards, effective dates, pricing, accessorials and volume commitments.',
      'Compare each draft rate and lane rule with signed terms, including routing instructions and exceptions.',
      'Flag discrepancies and create a launch checklist with owners and a test shipment.']
  },
  {
    ids:['lg-service-review','lg-account-growth','lg-account-retention'],
    name:'Shipper Account Health & Growth',
    description:'Combine service reviews, retention risks, and expansion opportunities into one account plan.',
    steps:['Compile revenue, service, claims, margin and lane activity across the shipper record.',
      'Identify service deterioration, at-risk freight and routes with expansion potential.',
      'Prepare the customer business review with recovery actions, owners and a growth recommendation.']
  },
  {
    ids:['cn-bid-triage','bid-intake','cn-owner-prequal'],
    description:'Turn bid invitations into qualified pursuits with a documented go/no-go screen.',
    steps:['Extract the invitation, due dates, addenda, trade scope and owner prequalification requirements.',
      'Check market and scope fit, lead time, margin, team capacity, and prerequisites.',
      'Document go, hold, or pass reasons and create an estimating handoff for approved pursuits.'],
    output:'Prioritized bid queue, missing qualifications and estimating handoffs'
  },
  {
    ids:['cn-addenda','spec-addenda','cn-scope'],
    name:'Spec, Addenda & Trade Scope Review',
    description:'Turn current drawings and specifications into a trade scope matrix and flag changes as addenda arrive.',
    steps:['Read the current set and map inclusions, exclusions, alternates and responsibilities by trade.',
      'Compare addenda with the previous version and identify affected quantities, bid dates, and scope gaps.',
      'Publish an updated scope matrix and send flagged additions to estimating for review.']
  },
  {
    ids:['cn-change-orders','changes','cn-changes'],
    name:'Field Notice to Change Order',
    description:'Follow a field change from initial notice through pricing, owner approval and billing eligibility.',
    steps:['Capture and tag the field notice, evidence, required dates and affected scope.',
      'Estimate labor and materials, route for pricing, and track owner approval and potential schedule impact.',
      'Update the change log and flag which changes may enter the contract, billing and WIP.']
  },
  {
    ids:['cn-closeout','closeout','cn-punch'],
    name:'Punch List & Project Closeout',
    description:'Route remaining field corrections and assemble turnover evidence and final documents in one workflow.',
    steps:['Assign punch items and due dates to trades and verify completion evidence.',
      'Match testing, warranties, O&Ms, as-builts and sign-offs to the turnover checklist.',
      'Escalate incomplete items and deliver the verified owner closeout package.']
  },
  {ids:['cn-wip-close','wip']},
  {ids:['cn-pay-apps','pay-apps']},
  {ids:['cn-subpay','subcontractors']},
  {ids:['cn-labor','labor']},
  {ids:['cn-rfi','rfi']},
  {
    ids:['ad-lead-response','ad-showroom'],
    name:'Lead Response & Customer Follow-Up',
    description:'Respond to new leads and pick up open showroom follow-up from one prioritized customer queue.',
    steps:['Match online inquiries and showroom visits to CRM records and carry forward prior contact.',
      'Check response SLAs, consent, appointment status, assigned salesperson, and overdue follow-up.',
      'Draft next actions and reassign unanswered leads for manager review.']
  },
  {
    ids:['ad-repair-order','ad-appointments','ad-estimates'],
    name:'Service Check-In to Estimate',
    description:'Prepare appointments, build repair orders, and validate estimates before getting customer authorization.',
    steps:['Verify the appointment, VIN, concerns, service history, recalls and coverage before check-in.',
      'Capture the concern in the repair order, match diagnostic findings and proposed labor and parts.',
      'Flag estimate or coverage exceptions and route the updated estimate for customer authorization.'],
    output:'Prepared appointments, reconciled repair orders and estimates ready for authorization'
  },
  {
    ids:['ad-funding','funding','ad-jacket','jacket'],
    name:'Deal Jacket to Funding',
    description:'Review the deal jacket and accounting entries, then follow outstanding lender stipulations through funding.',
    steps:['Check required signatures, supporting documents, lender terms and posting amounts against the deal.',
      'Resolve missing stipulations and mismatched amounts before submission or posting.',
      'Track contract-in-transit aging and confirm funded proceeds with accounting.'],
    approval:'F&I reviews lender submissions. Accounting clears posting and funding reconciliation.'
  },
  {ids:['ad-payroll-audit','dealer-pay']},
  {ids:['ad-cancellations','fi']},
  {ids:['ad-oem','oem']},
  {ids:['ad-warranty','warranty']},
  {ids:['ad-aged-inventory','inventory']},
  {ids:['ad-declined-service','declined-service']},
  {
    ids:['triage','sla'],
    name:'Work Order Triage & SLA Tracking',
    description:'Route incoming service tickets and track them to the response deadline.',
    steps:['Read each request, identify duplicates and determine impact and urgency.',
      'Assign an owner with the applicable service commitment and response time.',
      'Escalate tickets at risk of missing an SLA and track them through resolution.'],
    output:'Assigned work orders and SLA exception queue'
  }
];

export const workflowAliases = Object.fromEntries(workflowGroups.flatMap(({ids:[primary,...aliases]})=>
  aliases.map(id=>[id,primary])));

export const canonicalWorkflowId = id => Object.hasOwn(workflowAliases,id) ? workflowAliases[id] : id;

export function consolidateCatalog(catalog) {
  const byId=new Map(catalog.map(app=>[app.id,app]));
  const merged=new Map();
  for(const {ids:[primary,...aliases],...overrides} of workflowGroups) {
    const main=byId.get(primary);
    if(!main||aliases.some(id=>byId.get(id)?.industry!==main.industry)) {
      throw new Error('Invalid workflow consolidation: '+primary);
    }
    const keywords=new Set(main.keywords||[]);
    const teams=new Set([main.team].filter(Boolean));
    for(const id of aliases) {
      const app=byId.get(id);
      keywords.add(app.name);
      if(app.team) teams.add(app.team);
      for(const keyword of app.keywords||[]) keywords.add(keyword);
    }
    merged.set(primary,{...main,...overrides,keywords:[...keywords],teams:[...teams]});
  }
  return catalog.filter(app=>!Object.hasOwn(workflowAliases,app.id)).map(app=>merged.get(app.id)||app);
}
