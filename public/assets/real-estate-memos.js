// Fictional scenarios only. Screen fields follow chat-scenarios.js.
// Rent rolls, debt quotes, diligence budgets and forecasts are synthetic assumptions.
const inputs = [
  {
    id: 'D-241', name: 'Cedar Row Apartments', market: 'Charlotte, NC', type: 'Multifamily',
    size: '144 units', count: 144, unit: 'unit', ask: 24800000, occupancy: 93, dscr: 1.38,
    recommendation: 'Advance to diligence with a tax contingency',
    summary: 'Authorize $18,000 for initial reviews. Withhold an offer until the tax estimate and concession ledger reconcile. A $120,000 increase in taxes would leave just $900 of annual NOI above the coverage floor.',
    rent: '134 of 144 homes are occupied, rounded to 93%. The model values each home at $1,450 a month. It assumes no income from renovating or leasing the ten vacant homes.',
    revenue: [['Gross scheduled rent',2505600],['Ten vacant homes',-174000],['Concessions and bad debt',-56000],['Parking, utilities and fees',117800]],
    expenses: [['Property tax',375000],['Insurance',138000],['Payroll and management',260000],['Repairs and turnover',181000],['Utilities and administration',156000]],
    work: 'Turn ten vacant homes at $18,000 each and reserve $180,000 for building systems. Confirm both scopes before releasing capital.',
    capex: 360000, reserve: 43200, growth: 0.04, exit: 0.0575,
    scenario: 'Tax reset and concessions', hit: 156000,
    risk: 'A $120,000 reassessment plus $36,000 in additional annual concessions brings coverage below 1.25×. If both persist, size the loan to stressed income or renegotiate price.',
    requests: [
      ['Tax counsel', 'Dec 15', 'Model taxes at the purchase price and quantify any appeal.', 4000],
      ['Accounting', 'Dec 16', 'Tie the received rent roll and trailing 12 months to collections. Test the $56,000 loss allowance.', 5000],
      ['Engineering', 'Dec 18', 'Walk ten vacant units and reconcile the 12-month capital ledger to the $360,000 scope.', 9000]
    ]
  },
  {
    id: 'D-242', name: 'Paloma Trade Center', market: 'Mesa, AZ', type: 'Industrial',
    size: '118,000 sf', count: 118000, unit: 'sf', ask: 19600000, occupancy: 97, dscr: 1.42,
    recommendation: 'Advance subject to renewal evidence',
    summary: 'Authorize $14,500 for lease and physical diligence. Seek a signed renewal on the 30,000 sf suite before committing equity. Six months of downtime would put coverage below the screening threshold.',
    rent: 'The model assumes 114,460 of 118,000 sf leased at $10 per sf annually, plus expense recoveries. One 30,000 sf suite accounts for 26.2% of leased area and rolls in year two.',
    revenue: [['Gross scheduled rent',1180000],['3,540 sf vacant',-35400],['Expense recoveries',305100]],
    expenses: [['Property tax',193000],['Insurance',61000],['Common area maintenance',105000],['Management and administration',47000]],
    work: 'Reserve $120,000 for roof and dock repairs and $180,000 for tenant improvements at $6 per sf on the expiring suite. The base case assumes an on-time renewal.',
    capex: 300000, reserve: 29500, growth: 0.035, exit: 0.0575,
    scenario: 'Six-month rollover gap', hit: 190000,
    risk: 'Holding first-year rents flat, six months of lost rent costs $150,000 plus $40,000 of unrecovered expenses. New leasing fees and improvements beyond the initial budget would reduce distributions further.',
    requests: [
      ['Leasing', 'Dec 15', 'Obtain tenant correspondence, renewal options and the signed 30,000 sf lease.', 3500],
      ['Engineering', 'Dec 17', 'Measure clear heights against the assumed 28 feet and price roof and dock work.', 8000],
      ['Accounting', 'Dec 18', 'Reconcile the $305,100 recovery schedule to lease caps and billings.', 3000]
    ]
  },
  {
    id: 'D-244', name: 'Peachtree Commerce Park', market: 'Atlanta, GA', type: 'Industrial',
    size: '156,000 sf', count: 156000, unit: 'sf', ask: 31500000, occupancy: 96, dscr: 1.45,
    recommendation: 'Prioritize tenant credit and roof diligence',
    summary: 'Request $22,500 for diligence. The strongest reported coverage in the seven-deal shortlist depends on collections from a 52,000 sf anchor. Require a roof inspection and tenant credit files before submitting a bid.',
    rent: 'Model 149,760 leased sf at $12 per sf per year. The anchor occupies one third of the park and pays $624,000 in annual base rent. Recoveries assume tenants reimburse 85% of building expenses, rounded.',
    revenue: [['Gross scheduled rent',1872000],['6,240 sf vacant',-74880],['Expense recoveries',475693]],
    expenses: [['Property tax',276000],['Insurance',78000],['Common area maintenance',154000],['Management and administration',52000]],
    work: 'Allow $468,000 for a roof overlay at $3 per sf and $112,000 for paving and drainage. Full replacement at $7 per sf would require $624,000 more equity without a seller credit.',
    capex: 580000, reserve: 39000, growth: 0.0325, exit: 0.0575,
    scenario: 'Anchor arrears', hit: 260000,
    risk: 'Five months of missed base rent from the anchor costs $260,000 before any lost expense recoveries. Seek a guaranty or a funded holdback if the tenant cannot demonstrate liquidity.',
    requests: [
      ['Credit', 'Dec 15', 'Obtain two years of anchor financials and verify the $52,000 monthly payment history.', 4500],
      ['Engineering', 'Dec 16', 'Inspect all 156,000 sf of roof, take core samples and price overlay versus replacement.', 12500],
      ['Legal', 'Dec 18', 'Verify guaranties, tenant offsets and responsibility for roof repairs and expense caps.', 5500]
    ]
  },
  {
    id:'D-243',name:'Juneberry Flats',market:'Tampa, FL',type:'Multifamily',
    size:'108 units',count:108,unit:'unit',ask:21100000,occupancy:91,dscr:1.32,
    recommendation:'Hold the bid for flood and collections evidence',
    summary:'Request $16,000 to test the operating history and flood exposure. There is only $55,388 of annual coverage headroom. Obtain a binding quote before allowing a deposit to go hard.',
    rent:'98 occupied homes pay an assumed $1,575 per month. Ten vacant homes contribute no rent. Match the most recent six bank statements to the resident ledger.',
    revenue:[['Gross scheduled rent',2041200],['Vacancy',-189000],['Other income',134600],['Credit loss and concessions',-50000]],
    expenses:[['Property tax',315000],['Insurance',177000],['Management and payroll',210000],['Repairs and utilities',190350]],
    work:'Fund a $175,000 drainage project plus $115,000 for ground-floor finishes. Inspect the elevation certificates and compare the deductible against the reserve.',
    capex:290000,reserve:32400,growth:.03,exit:.0575,
    scenario:'Flood premium reset',hit:78000,
    risk:'An additional $78,000 of annual premium would reduce coverage below the floor. Reprice against the bound premium or require a seller credit.',
    requests:[['Risk','Dec 14','Obtain flood zone determination, elevation certificates and renewal indication.',5500],['Accounting','Dec 16','Trace six months of deposits to tenant receipts and isolate late fees.',3000],['Engineering','Dec 18','Scope storm drainage and verify outstanding flood repairs.',7500]]
  },
  {
    id:'D-245',name:'Mesa Verde Apartments',market:'San Antonio, TX',type:'Multifamily',
    size:'172 units',count:172,unit:'unit',ask:28400000,occupancy:94,dscr:1.37,
    recommendation:'Verify the staffing plan before accepting payroll savings',
    summary:'Request $19,000 to validate payroll, resident turnover and renovation bids. Do not underwrite an increase in rents from improvements until the leasing team provides signed comparables.',
    rent:'162 occupied homes at $1,380 a month. The other ten homes are vacant. The model deducts $84,000 for concessions and collection loss.',
    revenue:[['Gross scheduled rent',2848320],['Vacancy',-165600],['Other income',209000],['Credit loss and concessions',-84000]],
    expenses:[['Property tax',513000],['Insurance',201000],['Management and payroll',335000],['Repairs and utilities',299670]],
    work:'Allow $12,000 each for 40 units plus a $100,000 contingency. Require two comparable bids with flooring and appliances broken out.',
    capex:580000,reserve:51600,growth:.035,exit:.0575,
    scenario:'Payroll and turnover',hit:145000,
    risk:'An additional $95,000 in loaded payroll plus $50,000 in turnover costs would push coverage below 1.25×. Retain current staffing costs until the manager signs a fixed fee schedule.',
    requests:[['Operations','Dec 15','Reconcile headcount, benefits and overtime to the proposed staffing plan.',4000],['Construction','Dec 17','Inspect the proposed 40-unit scope and obtain competitive bids.',11000],['Leasing','Dec 18','Compare renovation premiums with executed leases net of concessions.',4000]]
  },
  {
    id:'D-246',name:'Copperfield Logistics',market:'Raleigh, NC',type:'Industrial',
    size:'92,000 sf',count:92000,unit:'sf',ask:17900000,occupancy:92,dscr:1.31,
    recommendation:'Condition the offer on a free-rent credit',
    summary:'Authorize $13,500 to verify tenant options and abatement schedules. Ask the seller to escrow any unexpired concessions through the first payment date.',
    rent:'84,640 sf leased at $12 per sf annually. Recoveries assume the leases permit full billing on occupied suites. The allowance includes only documented free rent.',
    revenue:[['Gross scheduled rent',1104000],['Vacancy',-88320],['Recoveries',222000],['Free rent',-30000]],
    expenses:[['Property tax',149000],['Insurance',48000],['Maintenance',89000],['Management and administration',42342]],
    work:'Reserve $150,000 for dock equipment and $135,000 for tenant improvements. Delay the second phase until renewal economics are confirmed.',
    capex:285000,reserve:23000,growth:.03,exit:.06,
    scenario:'Unreported rent holiday',hit:72000,
    risk:'Three additional months of abatement on a 24,000 sf suite would cost $72,000. Confirm that renewals do not restart an abatement period.',
    requests:[['Counsel','Dec 14','Abstract tenant amendments and all remaining renewal options.',5500],['Accounting','Dec 16','Tie free rent to cash receipts and calculate the escrow request.',3000],['Engineering','Dec 18','Inspect levelers, dock doors and pavement before pricing repairs.',5000]]
  },
  {
    id:'D-247',name:'Magnolia Court',market:'Orlando, FL',type:'Multifamily',
    size:'96 units',count:96,unit:'unit',ask:15200000,occupancy:90,dscr:1.29,
    recommendation:'Defer pricing until the insurance quote is firm',
    summary:'Request $12,000 to validate insurance, resident renewals and building condition. Only $22,800 of annual income separates the base case from minimum coverage.',
    rent:'86 of 96 units are occupied at $1,460 per month. The estimate holds in-place rents flat through the first year. Confirm month-to-month leases before assuming renewals.',
    revenue:[['Gross scheduled rent',1681920],['Vacancy',-175200],['Other income',113000],['Concessions and bad debt',-38000]],
    expenses:[['Property tax',275000],['Insurance',176000],['Management and payroll',218000],['Repairs and utilities',177420]],
    work:'Fund $160,000 for roof repairs and $90,000 for exterior maintenance. Confirm whether the insurer requires full replacement before binding.',
    capex:250000,reserve:28800,growth:.0275,exit:.06,
    scenario:'Renewal and premium shock',hit:51000,
    risk:'A $33,000 increase in premiums and $18,000 of renewal concessions would breach the coverage floor. Seek a lower price or reduce senior proceeds.',
    requests:[['Risk','Dec 14','Obtain wind coverage, loss history and binding terms.',3500],['Leasing','Dec 16','Reconcile the next 90 days of expirations to signed renewals.',2500],['Engineering','Dec 17','Confirm roof life and the carrier’s repair requirements.',6000]]
  },
];

const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
const usd = n => money.format(n);
const pct = n => (100*n).toFixed(2) + '%';
const times = n => n.toFixed(2) + '×';
const total = lines => lines.reduce((sum,row) => sum + row.at(-1), 0);
const section = (title, body, headers, rows) => ({title,body,headers,rows});

// Annual, end-of-period distributions plus repayment of the interest-only loan at sale.
function forecast(d, noi, debt, service, equity, growth, exit) {
  const sale = noi * (1+growth)**5 / exit;
  const proceeds = sale * 0.98 - debt;
  const flows = Array.from({length:5}, (_,i) => {
    const income = noi * (1+growth)**i;
    const distribution = income - service - d.reserve;
    return {income, distribution, cash:distribution + (i === 4 ? proceeds : 0)};
  });
  let lo = -0.99, hi = 1;
  for (let i=0; i<64; i++) {
    const rate = (lo+hi)/2;
    const pv = flows.reduce((v,f,j) => v + f.cash/(1+rate)**(j+1), 0);
    if (pv > equity) lo = rate;
    else hi = rate;
  }
  const multiple = flows.reduce((v,f) => v+f.cash,0) / equity;
  return {sale, proceeds, flows, irr:(lo+hi)/2, multiple};
}

export function buildMemo(d) {
  const {id,name,market,type,size,ask,dscr,occupancy,recommendation,summary} = d;
  const egi = total(d.revenue), expenses = total(d.expenses), noi = egi-expenses;
  const debt = ask*0.60, service = debt*0.0625, closing = ask*0.02;
  const basis = ask+closing+d.capex, equity = basis-debt;
  const base = forecast(d,noi,debt,service,equity,d.growth,d.exit);
  const budget = total(d.requests);
  // At a given hurdle, the PV of cash flows less equity varies linearly with the bid.
  const bidAt = hurdle => {
    const discount = (value, i) => value / (1 + hurdle) ** (i + 1);
    const pv = base.flows.reduce((sum,f,i)=>sum+discount(f.cash+service,i),0) + discount(debt,4);
    const capitalPerDollar = .42 + discount(.60,4) + base.flows.reduce((sum,_,i)=>sum+discount(.0375,i),0);
    return (pv - d.capex) / capitalPerDollar;
  };
  return {input:d,base,forecast:(growth,exit)=>forecast(d,noi,debt,service,equity,growth,exit),bidAt,id,name,market,type,size,ask,dscr,occupancy,asOf:'December 11, 2026',recommendation,summary,
    requests:d.requests, bid:bidAt(.12), budget, noi, equity, irr:base.irr, multiple:base.multiple, growth:d.growth, exit:d.exit,
    stressedCoverage:(noi-d.hit)/service, scenario:d.scenario, sections:[
    section('Investment screen', 'Fictional committee exercise. The December 11 broker screen supplies the ask, size, occupancy and stated coverage. The operating detail and financing below are illustrative estimates calibrated to that screen.', ['Measure','Deal','Mandate'], [
      ['Asset',type+' · '+market,'Sun Belt industrial or multifamily'],
      ['Asking price',usd(ask),'$15M–$35M'],['Occupancy',occupancy+'%','At least 88%'],
      ['Debt service coverage',times(dscr),'At least 1.25×']
    ]),
    section('Bid discipline','The return at asking price is '+pct(base.irr)+'. Target a 12% levered IRR for this exercise. Hold income, reserves and sale proceeds before debt constant. Resize the interest-only loan to 60% of each bid and closing costs to 2%. These prices are negotiation limits subject to diligence.',
      ['Target IRR','Maximum price','Reduction from ask','Equity needed'],[.10,.12,.15].map(hurdle=>{
        const price=bidAt(hurdle);
        return [pct(hurdle),usd(price),pct(1-price/ask),usd(.42*price+d.capex)];
      })),
    section('Year-one operating statement',d.rent,['Operating line','Annual amount'],[
      ...d.revenue.map(([k,v])=>[k,usd(v)]),['Effective gross income',usd(egi)],
      ...d.expenses.map(([k,v])=>[k,usd(-v)]),['Total operating costs',usd(-expenses)],
      ['Net operating income',usd(noi)],['Going-in cap rate',pct(noi/ask)],['Expense ratio',pct(expenses/egi)]
    ]),
    section('Acquisition funding',d.work+' Diligence is included in closing costs.',['Uses and sources','Amount'],[
      ['Purchase price',usd(ask)],['Price per '+d.unit,usd(ask/d.count)],['Closing costs at 2%',usd(closing)],
      ['Initial capital budget',usd(d.capex)],['Total cost',usd(basis)],['Senior loan at 60% of price',usd(debt)],
      ['Required equity',usd(equity)],['Annual interest at 6.25%',usd(service)],['Debt yield',pct(noi/debt)]
    ]),
    section('Coverage and loan sizing',d.risk+' The maximum loan assumes 6.25% interest only and a 1.25× coverage floor, before any loan-to-value limit.',
      ['Case','Annual NOI','Coverage','Maximum loan'],[['Base',noi],['10% NOI decline',noi*0.90],[d.scenario,noi-d.hit]].map(([label,v])=>[label,usd(v),times(v/service),usd(v/1.25/0.0625)])),
    section('Five-year equity cash flow','Assume annual NOI growth of '+pct(d.growth)+', a five-year interest-only loan and a recurring '+usd(d.reserve)+' annual reserve below NOI. Year five includes net proceeds of '+usd(base.proceeds)+' after 2% selling costs and loan payoff. Returns are before tax and sponsor fees.',
      ['Year','NOI','After interest and reserve','Equity cash flow'],[
        ['Closing','–','–',usd(-equity)],...base.flows.map((f,i)=>[String(i+1),usd(f.income),usd(f.distribution),usd(f.cash)])
      ]),
    section('Exit sensitivity','A sale at the end of year five uses year-six NOI. Each case changes annual income growth and the exit cap rate. The specific coverage shocks above are separate tests.',
      ['Case','Growth','Exit cap','Sale price','Equity IRR','Multiple'],[['Downside',d.growth-0.02,d.exit+0.0075],['Base',d.growth,d.exit],['Upside',d.growth+0.01,d.exit-0.0025]].map(([label,g,c])=>{
        const f = forecast(d,noi,debt,service,equity,g,c);
        return [label,pct(g),pct(c),usd(f.sale),pct(f.irr),times(f.multiple)];
      })),
    section('Conditions for a return to committee','Proposed December 2026 assignments total '+usd(budget)+'. Return with written findings, updated coverage and a revised bid recommendation. No purchase authority is requested.',
      ['Owner','Due','Required evidence','Budget'],d.requests.map(([owner,due,task,cost])=>[owner,due,task,usd(cost)]))
  ]};
}

export const memos = Object.fromEntries(inputs.map(d => [d.id,buildMemo(d)]));
export default memos;
