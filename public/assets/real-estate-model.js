export const demoDate = '2026-12-11';

export const investors = [
  {id:'LP-101', name:'Alder Peak Family Office', commitment:18000000, paid:13200000, distributed:2850000, nav:15600000},
  {id:'LP-102', name:'West Ferry Endowment', commitment:14000000, paid:10500000, distributed:1970000, nav:12300000},
  {id:'LP-103', name:'Longview Municipal Trust', commitment:22000000, paid:16800000, distributed:3160000, nav:20100000},
  {id:'LP-104', name:'Plainside Retirement Fund', commitment:19000000, paid:14200000, distributed:2580000, nav:16600000},
  {id:'LP-105', name:'Fable Creek Foundation', commitment:11000000, paid:8100000, distributed:1620000, nav:9300000},
  {id:'LP-106', name:'Blackwater Demo GP', commitment:4000000, paid:3100000, distributed:685000, nav:3950000}
];

export const contacts = [
  ['CF-101','Jordan Bell','Alder Peak Family Office','Investor','Quarterly update scheduled'],
  ['CF-102','Emerson Reed','West Ferry Endowment','Investor','Annual meeting invite drafted'],
  ['CF-103','Casey Cole','Paloma Brokerage','Broker','Request environmental package'],
  ['CF-104','Riley Hart','Cedar Row Advisors','Broker','Confirm trailing collections'],
  ['CF-105','Quinn Stone','Peachtree Realty','Operating partner','Schedule roof inspection']
];

export const documents = [
  {id:'IR-001',title:'Q3 2026 Investor Letter',category:'Reporting',date:'2026-10-15',
   body:'Portfolio occupancy remained stable. Leasing teams focused on renewal retention and delinquency collections. The investment team continues to normalize new acquisition packages against current operating budgets. The capital schedule in the investor register reflects activity recorded through September 30.'},
  {id:'IR-002',title:'Quarterly capital statements',category:'Capital accounts',date:'2026-10-15',
   body:'Beginning capital, contributions, distributions, and ending NAV appear in the sample register. Performance multiples assume the listed end-of-period NAV and omit investor-level taxes.'},
  {id:'IR-003',title:'Annual meeting agenda',category:'Investor relations',date:'2026-12-01',
   body:'Portfolio operating review, debt maturities, disposition watchlist, acquisition pipeline, and questions for the investment team. This example document contains fictional material.'},
  {id:'IR-004',title:'Distribution review policy',category:'Governance',date:'2026-12-05',
   body:'Finance prepares the allocation, reconciles it to paid-in capital and applicable governing terms, and routes the draft for review. This example uses a simple pro-rata illustration.'}
];

export const diligence = [
  ['Financial','Rent roll, T12 and bank collections tie-out','Acquisitions',true],
  ['Physical','Property condition assessment and capex estimates','Asset management',false],
  ['Legal','Title, survey and entity documents','Counsel',false],
  ['Environmental','Phase I ESA and follow-up if required','Risk',false],
  ['Debt','Indicative term sheet and lender covenant matrix','Capital markets',false],
  ['Insurance','Coverage quotes and loss runs','Risk',false],
  ['Market','Comparable transactions, lease evidence and supply','Research',true],
  ['Closing','Settlement statement and funding checklist','Finance',false]
];

export const saleComps = [
  ['2026-10-21','Maple Courtyard','Charlotte, NC','Multifamily',152,25400000,5.38],
  ['2026-09-18','Millbrook Lofts','Raleigh, NC','Multifamily',116,19800000,5.61],
  ['2026-09-03','Pine Needle Warehouse','Mesa, AZ','Industrial',126000,21700000,5.85],
  ['2026-08-22','Canyon Freight Center','Chandler, AZ','Industrial',112000,17650000,6.15],
  ['2026-08-02','Laurel Gates','Tampa, FL','Multifamily',112,21800000,5.80],
  ['2026-07-27','Brookstone Trade Court','Atlanta, GA','Industrial',141000,29300000,5.74]
];

export const leaseComps = [
  ['Charlotte, NC','Brookmeadow Flats','Multifamily','2 bed / 2 bath',1715,'Monthly, effective'],
  ['Charlotte, NC','Tamarind Court','Multifamily','2 bed / 2 bath',1780,'Monthly, effective'],
  ['Mesa, AZ','Copper Park Flex','Industrial','76,800 sf',13.10,'Annual / sf, NNN'],
  ['Mesa, AZ','East Copper Distribution','Industrial','120,000 sf',12.65,'Annual / sf, NNN'],
  ['Atlanta, GA','West Arch Commerce','Industrial','155,000 sf',13.40,'Annual / sf, NNN'],
  ['Tampa, FL','Grove Landing','Multifamily','2 bed / 2 bath',1750,'Monthly, effective']
];

export const markets = [
  ['Charlotte, NC','Multifamily','High conviction','Verify 2027 deliveries and concessions at competing Class A properties.'],
  ['Mesa, AZ','Industrial','High conviction','Tenant rollover and power capacity matter more than headline vacancy.'],
  ['Tampa, FL','Multifamily','Selective','Require active insurance quotes and test storm deductibles.'],
  ['Atlanta, GA','Industrial','High conviction','Prioritize infill assets with diverse tenancy and near-term mark-to-market.'],
  ['Raleigh, NC','Industrial','Selective','Review overlapping renewal dates and sponsor TI assumptions.'],
  ['Orlando, FL','Multifamily','Selective','Confirm insurance and prove post-renovation leasing spreads.']
];

export function metrics(noi, price, ltv, interest, debtTerm, exitCap, noiGrowth, sellingCost) {
  const debt = price * ltv;
  const monthlyRate = interest / 12;
  const periods = debtTerm * 12;
  const payment = monthlyRate ? debt * monthlyRate / (1 - (1 + monthlyRate) ** -periods) : debt / periods;
  const service = payment * 12;
  const year5Noi = noi * (1 + noiGrowth) ** 5;
  const sale = year5Noi / exitCap;
  const factor = (1 + monthlyRate) ** 60;
  const remaining = monthlyRate ? debt * factor - payment * (factor - 1) / monthlyRate : debt - payment * 60;
  const equity = price - debt;
  const cashFlow = Array.from({length:5},(_,i) => noi * (1 + noiGrowth) ** i - service);
  const terminal = sale * (1 - sellingCost) - Math.max(0, remaining);
  cashFlow[4] += terminal;
  return {
    debt,equity,service,year5Noi,sale,terminal,cashFlow,
    cap:noi/price,dscr:service ? noi/service : null, multiple:equity ? cashFlow.reduce((a,v)=>a+v,0)/equity : null
  };
}
