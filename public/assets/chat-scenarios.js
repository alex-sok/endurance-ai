const amount = n => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(n);
const m = n => '$' + n.toFixed(1) + 'M';
const report = (title, summary, headers, rows, next, action) => ({title, summary, headers, rows, next, action});

export const dealInbox = [
  ['D-241','Cedar Row Apartments','Charlotte, NC','Multifamily',144,24.8,1.38,93,'Dec 11','Rent roll and T12 received. Verify concessions and tax reassessment.'],
  ['D-242','Paloma Trade Center','Mesa, AZ','Industrial',118,19.6,1.42,97,'Dec 11','Confirm lease rollover and clear heights.'],
  ['D-243','Juneberry Flats','Tampa, FL','Multifamily',108,21.1,1.32,91,'Dec 10','Ask for the last six months of collections and flood coverage.'],
  ['D-244','Peachtree Commerce Park','Atlanta, GA','Industrial',156,31.5,1.45,96,'Dec 10','Request tenant credit files and roof inspection.'],
  ['D-245','Mesa Verde Apartments','San Antonio, TX','Multifamily',172,28.4,1.37,94,'Dec 09','Test payroll savings and verify renovation costs.'],
  ['D-246','Copperfield Logistics','Raleigh, NC','Industrial',92,17.9,1.31,92,'Dec 08','Confirm remaining free rent and renewal options.'],
  ['D-247','Magnolia Court','Orlando, FL','Multifamily',96,15.2,1.29,90,'Dec 07','Request an insurance quote and verify renewal assumptions.'],
  ['D-248','Harbor View Offices','Jacksonville, FL','Office',132,18.1,1.44,94,'Dec 07','Office is outside the mandate.'],
  ['D-249','Rivergate Apartments','Austin, TX','Multifamily',182,37.4,1.38,93,'Dec 08','Ask exceeds the $35M ceiling by $2.4M.'],
  ['D-250','Horizon Commerce','Phoenix, AZ','Industrial',110,23.2,1.21,96,'Dec 09','Coverage is below the 1.25× minimum.'],
  ['D-251','Blue Heron Flats','Savannah, GA','Multifamily',104,18.0,1.31,84,'Dec 11','Occupancy is below the 88% minimum.']
];

export const qualifies = ([,,market,type,,ask,dscr,occupied]) =>
  /, (AZ|FL|GA|NC|TX)$/.test(market) && ['Multifamily','Industrial'].includes(type) && ask >= 15 && ask <= 35 && dscr >= 1.25 && occupied >= 88;

function screenDeals() {
  const matches = dealInbox.filter(qualifies);
  const passed = dealInbox.filter(deal => !qualifies(deal));
  const rows = [...matches, ...passed].map(deal => {
    const [id,name,market,type,size,ask,dscr,occupied,date,note] = deal;
    return [id + ' · ' + date, name + ' · ' + market, type + (type === 'Industrial' ? ' · ' + size + 'k sf' : type === 'Multifamily' ? ' · ' + size + ' units' : ''), m(ask), dscr.toFixed(2) + '×', occupied + '%', (qualifies(deal) ? 'Advance · ' : 'Pass · ') + note];
  });
  return report('5-day acquisitions inbox screen',
    'Reviewed 11 distinct broker emails from December 7–11, 2026. ' + matches.length + ' fit the initial screen and ' + passed.length + ' are passes. Criteria: Sun Belt multifamily or industrial, $15M–$35M ask, at least 1.25× DSCR, and at least 88% occupancy.',
    ['Source email', 'Deal / market', 'Asset', 'Asking', 'DSCR', 'Occupancy', 'Decision / next step'], rows,
    'Start diligence on the seven qualifying deals. Magnolia Court has the thinnest qualifying coverage and needs a fresh insurance quote before committee review.',
    'Queue 7 diligence drafts');
}

const acquisitions = [
  ['screen','Screen the last five days of broker email. Which deals fit our criteria?',screenDeals],
  ['rank','Rank the qualifying deals by debt coverage.',()=>report('Coverage ranking','Seven deals cleared the initial screen. Ranking uses broker-provided DSCR.', ['Deal','Market','DSCR','Ask'],dealInbox.filter(qualifies).sort((a,b)=>b[6]-a[6]).map(d=>[d[1],d[2],d[6].toFixed(2)+'×',m(d[5])]),'Verify NOI and debt service before using the ranking for an investment decision.')],
  ['stress','Stress test coverage if net operating income falls 10%.',()=>report('NOI downside test','Debt service held flat. A 10% drop in NOI reduces each deal’s stated coverage by 10%.',['Deal','Base','Downside','1.25× screen'],dealInbox.filter(qualifies).map(d=>[d[1],d[6].toFixed(2)+'×',(d[6]*.9).toFixed(2)+'×',d[6]*.9>=1.25?'Clears':'Below floor']),'Ask lenders for indicative terms on any deal that falls below the floor.')],
  ['passes','Show the four passes and tell me what would have to change.',()=>report('Pass list','These four missed one hard screen each.',['Deal','Screen failure'],dealInbox.filter(d=>!qualifies(d)).map(d=>[d[1],d[9]]),'Revisit only if pricing, stabilized occupancy, debt terms, or mandate changes.')],
  ['diligence','Draft the first diligence requests for Cedar Row.',()=>report('Cedar Row diligence','Initial screen cleared at $24.8M, 1.38× coverage, and 93% occupancy.',['Request','Reason'],[['Trailing 12 revenue detail','Reconcile reported concessions and bad debt'],['Current lease file and rent roll','Check leased vs. occupied and expirations'],['Latest tax bill and assessment','Model post-close reassessment'],['12-month capex ledger','Separate recurring repairs and deferred work']],'Review the request before it leaves the acquisitions team.','Queue broker request draft')],
  ['mandate','What investment criteria did you apply?',()=>report('Acquisition mandate','Five-day inbox screen for direct acquisitions.',['Rule','Threshold'],[['Markets','Sun Belt'],['Asset types','Multifamily and industrial'],['Asking price','$15M–$35M'],['DSCR','At least 1.25×'],['Occupancy','At least 88%']],'The screen is preliminary. Financing, insurance and diligence determine whether a deal advances.')],
  ['compare','Compare Cedar Row and Juneberry Flats.',()=>report('Multifamily comparison','Cedar Row has stronger coverage and occupancy. Juneberry has the lower total ask.',['Deal','Ask / unit','DSCR','Occupancy'],[dealInbox[0],dealInbox[2]].map(d=>[d[1],amount(d[5]*1000000/d[4]),d[6].toFixed(2)+'×',d[7]+'%']),'Compare stabilized NOI and insurance costs before selecting a lead deal.')],
  ['capital','What purchase volume qualified this week?',()=>report('Qualified purchase volume','Seven offers total '+m(dealInbox.filter(qualifies).reduce((v,d)=>v+d[5],0))+'.',['Asset','Qualified deals','Asking volume'],['Multifamily','Industrial'].map(t=>{const rows=dealInbox.filter(d=>qualifies(d)&&d[3]===t);return [t,String(rows.length),m(rows.reduce((v,d)=>v+d[5],0))]}),'Asking volume represents the pipeline and does not commit capital.')],
  ['risk','Which qualified deals barely clear the screen?',()=>report('Deals near cutoff','Three qualifying properties are within 0.07× of the coverage floor.',['Deal','Coverage','Verification'],dealInbox.filter(d=>qualifies(d)&&d[6]<=1.32).map(d=>[d[1],d[6].toFixed(2)+'×',d[9]]),'Confirm actual collections and financing terms before requesting approval.')],
  ['committee','Draft a committee brief for the top three deals.',()=>report('Committee briefing draft','Recommend a first diligence round on three deals with strong coverage and at least 93% occupancy.',['Deal','Headline','Open question'],[dealInbox[3],dealInbox[1],dealInbox[0]].map(d=>[d[1],m(d[5])+' · '+d[6].toFixed(2)+'× coverage',d[9]]),'Draft for internal review. No offer or investment decision is recorded.','Queue committee draft')]
];

function freight(provider) {
  const get = () => provider?.() || {loads:[], invoices:[], rates:{}, commissions:[]};
  const ready = d => d.pod && ['Delivered','Ready to bill'].includes(d.status);
  const amountRows = l => [l.id,l.route,l.account,l.status,amount(l.customer),amount(l.carrier)];
  return [
    ['post','Prepare MF-1042 and MF-1051 for McLeod review.',question=>{
      const ids = Array.from((question || '').toUpperCase().matchAll(/\bMF-\d+\b/g), match=>match[0]);
      const rows = get().loads.filter(l=>(ids.length ? ids : ['MF-1042','MF-1051']).includes(l.id));
      const held = rows.filter(l=>/late|untracked/i.test(l.status)).length;
      return report('McLeod posting review',
        'Matched '+rows.length+' sample loads. '+(rows.length-held)+' draft updates can be queued. '+held+' need dispatch review before posting.',
        ['Load','Lane','Shipper','Status','Revenue','Carrier pay','Decision'],
        rows.map(l=>[...amountRows(l),/late|untracked/i.test(l.status)?'Hold · verify revised delivery appointment':'Ready · draft a status update']),
        'Review the carrier assignment, appointment and customer rate. This demo prepares drafts and makes no McLeod API call.',
        rows.length > held ? 'Queue McLeod drafts' : undefined);
    }],
    ['billing','Which loads are ready to bill?',()=>{const rows=get().loads.filter(ready);return report('Shipper billing queue',rows.length+' delivered loads have proof on file. Draft invoice total '+amount(rows.reduce((a,l)=>a+l.customer,0))+'.',['Load','Lane','Shipper','Status','Revenue','Carrier pay'],rows.map(amountRows),'Confirm accessorial receipts and shipper billing contacts before sending.','Queue invoice drafts');}],
    ['late','Which loads are late or untracked?',()=>report('Shipment exceptions','These loads require a dispatcher check-in.',['Load','Lane','Shipper','Status','Revenue','Carrier pay'],get().loads.filter(l=>/late|untracked/i.test(l.status)).map(amountRows),'Ask for the latest location and ETA. Prioritize the late appointment.')],
    ['audit','Which carrier invoices need review?',()=>report('Carrier invoice exceptions','Compared submitted amounts with the agreed rate and proof requirements.',['Invoice','Load','Submitted','Supported','Evidence'],get().invoices.filter(i=>i.status==='Review').map(i=>[i.id,i.load,amount(i.amount),amount(i.supported),i.document]),'Approve the supported amount or ask for missing proof in Carrier Invoice Audit.')],
    ['payout','Calculate this week’s broker commissions.',()=>report('Commission preview','Calculated from eligible delivered loads using the sample splits and adjustments.',['Broker','Eligible margin','Split','Adjustment','Draft payout'],get().commissions.map(([who,gross,rate,adj,total])=>[who,amount(gross),rate*100+'%',amount(adj),amount(total)]),'Verify the eligible loads in Commissions before exporting vouchers.')],
    ['rate','Which carrier rates still need confirmation?',()=>report('Unsigned sample confirmations','These rates remain in review.',['Load','Lane','Agreed carrier pay'],get().loads.filter(l=>!get().rates[l.id]).map(l=>[l.id,l.route,amount(l.carrier)]),'Open Rate Confirmation to inspect and confirm the supporting record.')],
    ['pod','Find missing proof of delivery.',()=>report('Proof-of-delivery follow-up','Records without proof are grouped here. Contact carriers only once delivery is confirmed.',['Load','Lane','Shipper','Status'],get().loads.filter(l=>!l.pod).map(l=>amountRows(l).slice(0,4)),'Request documentation after delivery and track the record on the load.')],
    ['margin','Rank loads by gross margin.',()=>report('Load margin ranking','Gross margin here is customer revenue less carrier pay.',['Load','Lane','Gross margin'],[...get().loads].sort((a,b)=>(b.customer-b.carrier)-(a.customer-a.carrier)).map(l=>[l.id,l.route,amount(l.customer-l.carrier)]),'Rate adjustments and unsupported charges may move the final margin.')],
    ['handoff','Draft a dispatch handoff for the next shift.',()=>report('Dispatch handoff draft','Prioritize untracked and late loads. Keep today’s billing items visible.',['Load','Lane','Owner','Next check'],get().loads.map(l=>[l.id,l.route,l.broker,ready(l)?'Verify shipper billing':/late|untracked/i.test(l.status)?'Confirm current location and ETA':'Monitor next appointment']),'Review and share internally with the next dispatcher.','Queue handoff draft')],
    ['payment','Draft a carrier payment status reply for CF-8114.',()=>report('Carrier reply draft','Invoice CF-8114 matches the signed rate and proof for load MF-1048. The sample payable is queued for the next settlement cycle.',['Source','Finding'],[['CF-8114','Matched to signed rate'],['MF-1048','Delivery paperwork on file']],'Confirm the settlement date in AP before sending the reply.','Queue reply draft')]
  ];
}

const construction = [
  ['wip','Which jobs need attention on this month’s WIP?', 'WIP exceptions', []],
  ['cash','Summarize the next 13 weeks of cash flow.', '13-week cash forecast', [['Weeks 1–4','+$182k expected','Receipts include three approved pay applications'],['Weeks 5–8','−$96k expected','Subcontractor disbursements lead collections'],['Weeks 9–13','+$137k expected','Retainage release still subject to closeout']]],
  ['ar','Which invoices are most past due?', 'Past-due receivables', []],
  ['retention','What retainage could we release this month?', 'Retainage release review', [['P6 · Summit Community Center','$46,800','Signed acceptance is on file'],['P5 · Cedar Point Library','$21,400','Lien waiver still missing']]],
  ['forecast','What changed in the job forecast this week?', 'Forecast changes', [['P2','+$32,000 cost to complete','Electrical labor estimate revised'],['P3','−$18,000 cost to complete','Equipment quote locked'],['P1','+$11,000 billing moved to next month','Owner approval missed cutoff']]],
  ['payapps','Which pay applications can we draft today?', 'Pay application queue', [['P1','December draft','Validate stored materials backup'],['P2','December draft','Match approved field progress to schedule of values'],['P3','Hold','Change order pending']]],
  ['hours','Where are projected labor hours above budget?', 'Labor exposure', [['P2','+410 hours','Review field crew split'],['P1','+180 hours','Compare booked hours and look-ahead plan']]],
  ['bids','Which bids need a go/no-go decision?', 'Bid intake', [['BD-119 · River Clinic','Go to estimator review','Trade scope fits and drawings are current'],['BD-124 · Civic Annex','Hold','Mechanical addendum due'],['BD-133 · Transit Shop','Pass','Bid date conflicts with crew capacity']]],
  ['rfi','What open RFIs might delay the schedule?', 'RFI watchlist', [['RFI-031','Three days past due','Structural sleeve conflict'],['RFI-042','Due tomorrow','Owner fixture approval']]],
  ['close','Draft a project controls note for Friday.', 'Project controls briefing', [['WIP','Two billing variances','Reconcile progress with pay applications'],['Cash','Weeks 5–8 need review','Confirm receipts timing'],['Change control','One approval pending','Get signed scope before invoicing']]]
];

const dealer = [
  ['overview','How are all 15 dealerships doing?', '15-store group summary', [['Nevada','3 dealerships','Review lead response at the smallest store'],['Arizona','3 dealerships','Check aged luxury inventory'],['Texas','3 dealerships','Review absorption and variable gross'],['Georgia','3 dealerships','Confirm service capacity and warranty credits'],['Florida','3 dealerships','Review the Orlando lead-feed exception']]],
  ['inventory','Which aged used cars should we move?', 'Inventory transfer candidates', [['U-1037 · 2022 luxury SUV','128 days','Move Scottsdale → Tampa after freight review'],['U-1148 · 2021 pickup','102 days','Move Mesa → Fort Worth after title check']]],
  ['sales','Where is used-car gross below plan?', 'Used gross exceptions', [['Copper Gate Toyota','Below target','Review auction vs. trade sourcing'],['Gulf Lantern Honda','Below target','Check age and reconditioning cost']]],
  ['payout','Show commission exceptions before payroll.', 'Payout exceptions', [['D-611','Duplicate mini','Review commissioned amount against the plan'],['D-708','Missing chargeback','Check signed deal and reverse through payroll review']]],
  ['service','Which service departments need help?', 'Service watchlist', [['Canyon Creek Toyota','Absorption below plan','Review open technician hours and parts fill'],['Peachline Hyundai','Appointment gap','Offer next-day work to declined-service list']]],
  ['leads','Which stores have lead-feed problems?', 'Lead watchlist', [['Citrus Ridge Volkswagen','Feed disconnected','Verify sample CRM mapping'],['Saguaro Basin Kia','Slow sample response','Review the next unassigned inquiries']]],
  ['retention','Which customers should get retention outreach?', 'Retention draft', [['C-1012','Lease ending','Review consent and offer an appraisal'],['C-1047','Declined service','Review estimate and draft a callback']]],
  ['oem','Where are we close to an OEM volume tier?', 'OEM pacing', [['Prairie Bend Ford','Near next tier','Verify eligible retail volume'],['Desert Lantern Chevrolet','Near next tier','Check final funded deliveries']]],
  ['close','What is holding up month-end close?', 'Close checklist', [['Magnolia Run Volvo','Missing floorplan tie-out','Confirm lender statement'],['Palm Harbor Lexus','Open repair-order accrual','Match posted parts and labor']]],
  ['visits','Plan my next three store visits.', 'Suggested store visits', [['Copper Gate Toyota','Used gross','Meet the finance lead and used-car director'],['Canyon Creek Toyota','Service absorption','Review technician capacity and pricing'],['Citrus Ridge Volkswagen','Lead feed','Resolve CRM handoff with operations']]]
];

function sampleReports(rows) {
  return rows.map(([id,prompt,title,records])=>[id,prompt,()=>report(title,'Reviewed the relevant fictional records for this workspace.',
    ['Record','Finding','Next step'],records,'Confirm the cited records before using the draft outside the demo.')]);
}

export function scenarios(kind, provider) {
  if (kind === 'real-estate') return acquisitions;
  if (kind === 'construction') {
    return sampleReports(construction).map(([id,prompt,run])=>{
      if (id === 'wip') return [id,prompt,()=>{
        const jobs = (provider?.()?.projects || []).filter(p=>/review/i.test(p.status));
        return report('WIP exceptions','Reviewed job-to-date cost and completion for the projects in this sample workspace.',
          ['Project','PM','Progress','Cost to date','Forecast margin','Next step'],
          jobs.map(p=>[p.name,p.pm,p.progress+'%',amount(p.cost),p.margin+'%','Review remaining labor and current cost-to-complete estimate.']),
          'Open the project record and confirm the PM’s cost estimate before publishing the forecast.');
      }];
      if (id === 'ar') return [id,prompt,()=>{
        const invoices = (provider?.()?.invoices || []).filter(i=>i.days>0).sort((a,b)=>b.days-a.days);
        return report('Past-due receivables',invoices.length+' invoices are past due, totaling '+amount(invoices.reduce((a,i)=>a+i.amount,0))+'.',
          ['Invoice','Project','Outstanding','Days late'],invoices.map(i=>[i.number,i.name,amount(i.amount),i.days+' days']),
          'Verify posted receipts and collect backup for the oldest invoice before drafting reminders.','Queue collection drafts');
      }];
      return [id,prompt,run];
    });
  }
  if (kind === 'dealership') return sampleReports(dealer);
  return freight(provider);
}
