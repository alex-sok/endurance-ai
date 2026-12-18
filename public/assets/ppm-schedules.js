import { bov, DEMO_DATE } from './bov-ppm-logic.js';
import { rollover, trend } from './bov-graphics.js';

// Supporting schedules for Project Solara, the sample acquisition in Fund III.
// No independent underwriting assumptions or alternate set of projected returns.
export function schedules({usd,money,pct,n,multiple,date,stats,table,block,facts,note,banner,sentence}) {
  const {subject:s,rentRoll,marketOverview:market}=bov;
  const occupied=rentRoll.filter(r=>r.expiry);
  const scope=bov.rolloverSchedule(rentRoll);
  const leases=bov.leaseCompStats(bov.leaseComps);
  const sales=bov.screenComps(bov.salesComps,s);
  const pricing=bov.pricing(s,sales.selected);
  const {reconciliation:r}=pricing;
  const trailing=s.t12.totals;
  const body=(headers,rows,left=[0])=>table(headers,rows,'pp-data',left);
  const series=(years,items)=>body(['USD',...years.map(y=>y.label)],
    items.map(([name,key,format=usd])=>[name,...years.map(y=>format(y[key]))]));
  const chart=(heading,rows,format)=>{
    const max=Math.max(...rows.map(([,v])=>Math.abs(v)));
    return block(heading,`<div class="pp-chart">${rows.map(([key,v])=>
      `<div><span>${key}</span><i><b style="width:${100*Math.abs(v)/(max||1)}%"></b></i><strong>${format(v)}</strong></div>`).join('')}</div>`);
  };
  const annual=(title,years,key,format=usd)=>chart(title,years.map(y=>[y.label,y[key]]),format);
  const columns=(left,right)=>`<div class="columns">${left}${right}</div>`;
  const operating='Property operations', research='Market evidence', finance='Capital plan', cash='Projected cash flows', partner='Partnership';
  return [
    ['Rent roll','In-place rent roll',operating,()=>
      stats([['Rentable area',n(s.rentableSf)+' SF'],['Base rent',usd(s.inPlaceAnnualBaseRent)],['Occupied',pct(s.occupancy)]])+
      block('Contract rents at '+date(DEMO_DATE),body(['Suite','Tenant','Area (SF)','Rent / SF','Annual rent','Monthly rent'],
        rentRoll.map(l=>[l.suite,l.tenant,n(l.sf),l.expiry?money(l.baseRentPsf):'Vacant',usd(l.annualRent),usd(l.monthlyRent)]),[0,1]))+
      chart('Share of annual base rent',occupied.map(l=>['Suite '+l.suite,l.annualRent/s.inPlaceAnnualBaseRent]),pct)+
      note('Reading the rent roll','Current contract rent excludes expense reimbursements. The vacant suite contributes no income until lease commencement in the projection.')],
    ['Lease expirations','Lease expiration profile',operating,()=>
      stats([['Term by rent',bov.waltByRent(rentRoll).toFixed(2)+' years'],['Term by area',bov.waltBySf(rentRoll).toFixed(2)+' years'],['Leased area',n(s.occupiedSf)+' SF']])+
      block('Square feet expiring by calendar year',rollover(scope.rows))+
      body(['Year','Leases','Expiring SF','Leased share','Annual rent','Rent share'],
        scope.rows.map(y=>[y.year,y.leasesExpiring,n(y.sfExpiring),pct(y.pctOfLeasedSf),usd(y.annualRentExpiring),pct(y.pctOfRent)]))+
      note('Renewal exposure','Expirations reflect the current contract term. Renewal options may change the timing. The schedule excludes unleased space from the weighted averages.')],
    ['Renewals','Renewal rights and increases',operating,()=>
      banner('Lease administration','Review each notice window against the original lease before projecting an extension.')+
      body(['Suite','Tenant','Expiration','Annual increase'],occupied.map(l=>[l.suite,l.tenant,date(l.expiry),pct(l.escalationPct)]),[0,1])+
      block('Options by tenant',facts(occupied.map(l=>['Suite '+l.suite,sentence(l.options)])))+
      note('Interpretation','Options belong to the tenant and may lapse. The model separately estimates renewal probability and downtime for a new lease.')],
    ['Lease evidence','Lease comparables',research,()=>
      stats([['In place / SF',money(s.avgInPlaceRentPsf)],['Market median',money(leases.medianRentPsf)],['In place vs. median',pct(leases.inPlaceVsMedian)]])+
      body(['Property','Signed','Area (SF)','Rent / SF','Term (mo.)','Free (mo.)'],
        bov.leaseComps.filter(l=>l.market===leases.market).map(l=>[l.name,l.leaseDate,n(l.sf),money(l.rentPsf),l.termMonths,l.freeRentMonths]))+
      columns(block('Rent range',facts([['Low',money(leases.minRentPsf)],['High',money(leases.maxRentPsf)],['Area-weighted rent',money(leases.sfWeightedRentPsf)]])),
        block('Concessions',facts([['Free rent',n(leases.avgFreeRentMonths)+' months'],['Improvements / SF',money(leases.avgTiPsf)],['Leases',leases.count]])))+
      note('Rent basis',`Annual triple-net rates in ${leases.market} exclude tenant concessions. A replacement lease may require additional improvements or free rent before the owner collects the quoted rate.`)],
    ['Trailing income','Trailing operating income',operating,()=>{
      const row=t=>[t.label,usd(t.revenue),usd(t.recoveries),usd(t.opex),usd(t.noi)];
      return stats([['Base rent',usd(trailing.revenue)],['Recoveries',usd(trailing.recoveries)],['Net operating income',usd(trailing.noi)]])+
        block(s.t12.period,table(['Month','Rent','Recoveries','Expenses','NOI'],[...s.t12.months.map(row),row({...trailing,label:'Total'})],'pp-data totals'))+
        note('Accounting basis',s.t12.basis);
    }],
    ['Expenses','Expense recoveries',operating,({assumptions:a})=>{
      const e=trailing.opexDetail;
      return stats([['Total expenses',usd(trailing.opex)],['Recoverable',usd(trailing.recoverableOpex)],['Recovered',usd(trailing.recoveries)]])+
        chart('Annual operating expenses',[['Real estate taxes',e.realEstateTaxes],['Insurance',e.insurance],['CAM and repairs',e.camRepairs],['Utilities',e.utilities],['Management',e.managementFee],['Administration',e.adminNonRecoverable]],usd)+
        block('Owner exposure',facts([['Leased share of property',pct(s.occupancy)],['Recoverable expenses less collections',usd(trailing.recoverableOpex-trailing.recoveries)],['Expenses paid by owner after recoveries',usd(trailing.opex-trailing.recoveries)]]))+
        note('Projection basis',`Operating costs grow at ${pct(a.opexGrowth)} annually. A vacant suite leaves the owner responsible for its share of recoverable costs until the tenant begins paying rent.`);
    }],
    ['Market supply','Deliveries and absorption',research,()=>
      banner(market.name,market.narrative[1])+
      block('Construction and demand in square feet',body(['Quarter','Deliveries','Net absorption','Under construction','Vacancy'],market.quarters.map((q,i)=>
        [q,n(market.deliveriesSf[i]),n(market.netAbsorptionSf[i]),n(market.underConstructionSf[i]),pct(market.vacancyRate[i])])) )+
      columns(block('Completions',trend('Quarterly deliveries',market.quarters,market.deliveriesSf,v=>(v/1e6).toFixed(1)+'M')),
        block('Absorption',trend('Space absorbed',market.quarters,market.netAbsorptionSf,v=>(v/1e6).toFixed(1)+'M')))+
      note('Demand context',market.narrative[0]+' '+market.note)],
    ['Sales evidence','Sales comparison screen',research,()=>
      stats([['Reviewed',sales.counts.universe],['Selected',sales.counts.selected],['Under contract',sales.counts.underContractSelected]])+
      body(['Selection step','Remaining'],sales.funnel.map(f=>[f.label,f.remaining]))+
      block('Selected sales',body(['Property','Area (SF)','Price / SF','Cap rate','Status'],sales.selected.map(c=>[c.name,n(c.sf),money(c.pricePerSf),pct(c.capRate),c.status])))+
      note('Contract risk','The screen includes a pending transaction. Its final price and timing remain subject to closing. The broker opinion of value includes the full set of screened sales.')],
    ['Valuation','Acquisition basis and value',research,({uses})=>
      banner('Pricing conclusion',`The modeled purchase price of ${usd(uses.purchasePrice)} falls within the value range of ${usd(r.low)} to ${usd(r.high)}.`)+
      block('Valuation approaches',body(['Approach','Weight','Low','Midpoint','High'],[
        ['Direct capitalization',pct(r.weights.directCap),...['low','mid','high'].map(k=>usd(pricing.directCap[k]))],
        ['Comparable sales',pct(r.weights.salesComparison),...['low','mid','high'].map(k=>usd(pricing.salesComparison[k]))],
        ['Reconciled value','',usd(r.low),usd(r.point),usd(r.high)]]))+
      columns(block('Income approach',facts([['Trailing NOI',usd(pricing.noi)],['Midpoint cap rate',pct(pricing.directCap.capRates.mid)],['Implied cap rate',pct(r.impliedCapRate)]])),
        block('Sales approach',facts([['Median / SF',money(pricing.salesComparison.pricePerSf.median)],['Implied value / SF',money(r.impliedPricePerSf)],['Purchase price / SF',money(uses.purchasePricePsf)]])))+
      note('Scope','The two approaches use the same asset and valuation date. The broker estimate is illustrative. Independent review would be needed for a related-party transaction.')],
    ['Financing','Proposed acquisition loan',finance,({assumptions:{loan:l},uses,projection:p})=>
      banner('Senior lender',l.lender)+
      stats([['Principal',usd(uses.loanAmount)],['Loan to value',pct(l.ltv)],['Fixed coupon',pct(l.rate)]])+
      columns(block('Loan structure',facts([['Term',l.termYears+' years'],['Interest only',l.ioMonths+' months'],['Amortization',l.amortYears+' years']])),
        block('Financing costs',facts([['Origination rate',pct(l.originationFeePct)],['Third-party costs',usd(l.thirdPartyCosts)],['Total financing costs',usd(uses.financingCosts)]])))+
      block('Credit metrics',facts([['First-year debt yield',pct(p.metrics.yearOneDebtYield)],['Minimum coverage',multiple(p.metrics.minDscr)],['Balance at sale',usd(p.exit.loanPayoff)]]))+
      note('Prepayment',l.prepayment+'.')],
    ['Suite revenue','Rent by suite',cash,({projection:p,assumptions:a})=>
      annual('Annual base rent',p.years,'baseRent')+
      body(['Suite',...p.years.map(y=>y.label)],p.suiteSummary.map(l=>[l.suite,...l.annualRent.slice(0,p.years.length).map(usd)]))+
      note('Lease-up',`The forecast assumes occupancy for suite ${a.vacantLeaseUp.suite} starting in month ${a.vacantLeaseUp.commencementMonth}. Current contracts govern scheduled increases until rollover.`)],
    ['Leasing costs','Leasing events and costs',cash,({projection:p,assumptions:a})=>
      stats([['Renewal probability',pct(a.renewalProbability)],['Downtime',a.downtimeMonths+' months'],['New lease term',a.newLeaseTermYears+' years']])+
      body(['Suite','Date','Event','Rate / SF','Cost'],p.suiteSummary.flatMap(l=>l.events.map(e=>[l.suite,e.date,e.phase,money(e.ratePsf),usd(e.leasingCost)])),[0,2])+
      note('Leasing cost basis',`The projection budgets ${money(a.tiRenewalPsf)} per SF for renewal improvements and ${money(a.tiNewPsf)} per SF for replacements. The initial vacant suite has a separate allowance of ${money(a.vacantLeaseUp.tiPsf)} per SF.`)],
    ['Capital program','Capital needs and reserves',finance,({projection:p,uses})=>
      stats([['Initial reserve',usd(uses.capexReserve)],['Exit release',usd(p.exit.reserveRelease)]])+
      annual('Annual capital spending',p.years,'capex')+
      body(['Year','Initial work','Leasing','Recurring','Reserve draw','End reserve'],p.years.map(y=>[y.label,usd(y.capexDetail.initialCapexProgram),usd(y.capexDetail.tenantImprovementsAndCommissions),usd(y.capexDetail.recurringReserve),usd(y.reserveDraw),usd(y.reserveBalanceEnd)]))+
      note('Funding sequence','Capital spending consumes the funded reserve first. Once the reserve runs out, operating cash supports additional improvements, commissions and recurring capital needs.')],
    ['Debt service','Debt service and coverage',finance,({projection:p})=>
      annual('Debt service coverage',p.years,'dscr',multiple)+
      series(p.years,[['Net operating income','noi'],['Interest','interest'],['Principal','principal'],['Debt service','debtService'],['Ending balance','endingLoanBalance'],['Debt yield','debtYield',pct]])+
      note('Coverage risk','Required payments rise when amortization begins. Slower lease-up or higher expenses could reduce coverage even with a fixed borrowing rate.')],
    ['Operating cash','Cash available for distribution',cash,({projection:p})=>
      annual('Operating cash before distributions',p.years,'cashFlowBeforeDistributions')+
      series(p.years,[['NOI','noi'],['Debt service','debtService'],['Capital spending','capex'],['Reserve draw','reserveDraw'],['Management fee','assetManagementFee'],['Cash on cash','cashOnCash',pct]])+
      note('Distribution basis','Cash on cash measures the annual operating distribution against contributed equity. The sale and any released reserves enter the final distribution separately.')],
    ['Sponsor fees','Sponsor compensation',partner,({terms:{fees:f},projection:{feeSummary:fees,years},wf})=>
      stats([['Fees before promote',usd(fees.totalFeesExcludingPromote)],['Promote',money(wf.gp.promote)]])+
      block('Fee schedule',body(['Fee','Basis','Rate','Amount'],[['Acquisition',f.acquisitionFeeBasis,pct(f.acquisitionFeePct),usd(fees.acquisitionFee)],['Management',f.assetManagementFeeBasis,pct(f.assetManagementFeePct),usd(fees.assetManagementFees)],['Disposition',f.dispositionFeeBasis,pct(f.dispositionFeePct),usd(fees.dispositionFee)]],[0,1]))+
      annual('Asset management fees',years,'assetManagementFee')+
      note('Fee timing','The purchase and sale each trigger a transaction fee. The operating projection deducts annual management fees before the partnership allocates distributions.')],
    ['LP cash flows','Limited partner cash flows',partner,({wf:w})=>
      stats([['Net IRR',pct(w.lp.irr)],['Equity multiple',multiple(w.lp.multiple)],['Profit',money(w.lp.profit)]])+
      chart('Distributions by year',w.periods.slice(1).map(row=>[row.label,row.lp]),money)+
      body(['Period','LP cash flow','Cumulative net cash'],w.lp.cashFlows.map((v,i,flows)=>[i?w.periods[i].label:'Closing',money(v),money(flows.slice(0,i+1).reduce((a,b)=>a+b,0))]))+
      note('Timing matters','The final distribution includes sale proceeds. A later exit or a lower sale price may change both the return of capital and the annualized investor return.')],
    ['Exit proceeds','Sale proceeds and releases',cash,({projection:{exit:e}})=>
      banner(date(e.exitDate),`Capitalizing forward NOI of ${usd(e.forwardNoi)} at ${pct(e.exitCap)} produces an estimated gross sale of ${usd(e.grossSalePrice)}.`)+
      block('Sale settlement',facts([['Gross sale',usd(e.grossSalePrice)],['Selling costs',usd(-e.saleCosts)],['Disposition fee',usd(-e.dispositionFee)],['Loan payoff',usd(-e.loanPayoff)],['Net proceeds',usd(e.netSaleProceeds)]]))+
      block('Remaining partnership cash',facts([['Capital reserve release',usd(e.reserveRelease)],['Working capital release',usd(e.workingCapitalRelease)],['Distributable exit proceeds',usd(e.exitDistributable)]]))+
      note('Rounding',sentence(e.rounding)+'.')],
    ['Exit sensitivity','Exit pricing and rent growth',cash,({sensitivity:g})=>{
      const matrix=(key,format)=>body(['Rent growth',...g.exitCaps.map(pct)],g.rows.map(row=>[pct(row.rentGrowth),...row.cells.map(c=>format(c[key]))]));
      return stats([['Base rent growth',pct(g.base.rentGrowth)],['Base exit cap',pct(g.base.exitCap)]])+
        block('LP equity multiple by exit cap',matrix('lpMultiple',multiple))+
        block('GP promote by exit cap',matrix('gpPromote',usd))+
        note('Reading the scenarios','Each row changes annual market rent growth. Each column changes the capitalization rate applied at exit. The scenarios do not assign probabilities to outcomes.');
    }],
    ['GP participation','General partner participation',partner,({wf:w})=>
      stats([['Capital committed',usd(w.gp.coInvestContributed)],['GP multiple',multiple(w.gp.multiple)],['GP IRR',pct(w.gp.irr)]])+
      block('Distribution components',body(['Period','Co-investment','Promote','Total'],w.periods.slice(1).map(y=>[y.label,money(y.gpCoInvest),money(y.gpPromote),money(y.gpTotal)])))+
      block('Full investment period',facts([['Co-investment proceeds',money(w.gp.coInvestDistributions)],['Performance allocation',money(w.gp.promote)],['Total GP distributions',money(w.gp.totalDistributions)],['Promote share of profit',pct(w.gp.promoteShareOfProfit)]]))+
      note('Alignment','The general partner participates through invested capital and through a performance allocation. Different incentives may affect decisions about leverage, holding period and timing of a sale.')],
    ['Investor reporting','Investor reporting and liquidity',partner,({terms:t})=>
      banner('Reporting calendar',t.reporting+'.')+
      block('Fund administration',facts([['Issuer',t.fundName],['General partner',t.generalPartner],['Property manager',t.propertyManager],['Distribution policy',t.distributionFrequency]]))+
      block('Investor review',facts([['Eligibility',t.investorEligibility],['Minimum commitment',usd(t.minimumCommitment)],['Transfer policy',sentence(t.liquidity)],['Target closing',date(t.targetClosing)]]))+
      note('Monitoring priorities','Compare leasing progress, cash collections and debt coverage against the underwriting schedule. Investigate changes to reserves, fees and the anticipated sale date before updating projected returns.')]
  ];
}
