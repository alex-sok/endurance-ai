import { schedules } from './ppm-schedules.js';
import { neighborhood } from './property-aerials.js';
import { ppm, bov, DEMO_DATE, DISCLAIMER } from './bov-ppm-logic.js';
import { trend } from './bov-graphics.js';

// The PPM and BOV share the same underlying asset and market research.
// All other deal inputs and financial schedules come from the PPM model.
const {subject, marketOverview:market} = bov;
const {sponsorTrackRecord:history, riskFactors, conflictsOfInterest, taxConsiderations, subscriptionSteps} = ppm;
const legend = 'SAMPLE generated from demo data. Not an offer to sell, or a solicitation of an offer to buy, any security.';
const whole = new Intl.NumberFormat('en-US');
const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0,currencySign:'accounting'});
const precise = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',currencySign:'accounting'});
const rate = new Intl.NumberFormat('en-US',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
const n = whole.format;
const usd = dollars.format;
const money = precise.format;
const pct = rate.format;
const multiple = v => v.toFixed(2)+'×';
const date = iso => new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'});
const ordinal = i => String(i).padStart(2,'0');
const sentence = text => text.replace(/; (\w)/g,(_,ch)=>'. '+ch.toUpperCase());
const label = text => `<div class="eyebrow">${text}</div>`;
const note = (key,text) => `<aside class="note-panel">${label(key)}<p>${text}</p></aside>`;
const banner = (key,text) => `<div class="pp-banner">${label(key)}<p>${text}</p></div>`;
const stats = pairs => `<div class="metrics">${pairs.map(([k,v])=>`<div>${label(k)}<strong>${v}</strong></div>`).join('')}</div>`;
const facts = pairs => `<dl class="facts">${pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const photo = (name,alt) => `<img src="/assets/bov-${name}.webp" alt="${alt}">`;
const block = (heading,body) => `<section><h3>${heading}</h3>${body}</section>`;
const list = (items,cls='') => `<div class="pp-list ${cls}">${items.map(({step,title,text},i)=>
  `<section><span>${ordinal(step??i+1)}</span><div><h3>${title}</h3><p>${sentence(text)}</p></div></section>`).join('')}</div>`;

// Only trusted text and markup from the bundled, fictional demo are used here.
function table(headings,rows,cls='',left=[0]) {
  const row = (values,tag) => '<tr>'+values.map((value,i)=>
    `<${tag}${tag==='th'?' scope="col"':''}${left.includes(i)?' class="left"':''}>${value}</${tag}>`).join('')+'</tr>';
  return `<table class="${cls}"><thead>${row(headings,'th')}</thead><tbody>${rows.map(r=>row(r,'td')).join('')}</tbody></table>`;
}

const sections = [
  ['Cover','Solara Investment Memorandum','Introduction',cover],
  ['Notices and legends','Notices and legends','Introduction',notices],
  ['Contents','Contents','Introduction',contents],
  ['Executive summary','Executive summary','Investment overview',summary],
  ['Investment highlights','Investment highlights','Investment overview',highlights],
  ['Offering and terms','The offering and terms','Investment overview',termsPage],
  ['Sponsor track record','Sponsor overview and track record','Investment overview',sponsor],
  ['Property and plan','Property and business plan','Real estate',property],
  ['Market overview','Market overview','Real estate',marketPage],
  ['Sources and uses','Sources and uses','Financial analysis',capital],
  ['Projected returns','Projected returns and sensitivity','Financial analysis',returns],
  ['Waterfall','Distribution waterfall','Financial analysis',distributions],
  ...schedules({usd,money,pct,n,multiple,date,stats,table,block,facts,note,banner,sentence}),
  ['Risk factors','Risk factors','Investor considerations',risks],
  ['Conflicts of interest','Conflicts of interest','Investor considerations',conflicts],
  ['Tax considerations','Tax considerations','Investor considerations',taxes],
  ['Subscription procedures','Subscription procedures','Investor considerations',subscription],
  ['Appendix','Appendix','Model reference',appendix]
];

function footer(page,title) {
  return `<footer><div><span>Confidential &nbsp; | &nbsp; Blackwater Partners</span><span>${title}<b>${page} / ${sections.length}</b></span></div>
    <p>${legend}</p></footer>`;
}

function interior(page,content) {
  const [short,title,group] = sections[page-1];
  return `<article class="sheet pp${page}" aria-label="${page}. ${title}">
    <div class="running"><span>Blackwater Partners</span>${label('Solara · Private placement memorandum')}</div>
    <div class="heading"><div>${label(group)}<h2>${title}</h2></div><span>${ordinal(page)}</span></div>
    <div class="content">${content}</div>${footer(page,short)}</article>`;
}

function cover({terms}) {
  return `<article class="sheet cover" aria-label="Cover">
    ${photo('cover',`Golden hour render of ${subject.name}`)}
    <div class="cover-top"><strong>Blackwater Partners</strong>${label(date(DEMO_DATE))}</div>
    <div class="pp-title">
      ${label('Confidential · Private placement memorandum')}
      <h1>Solara<br><span>Investment Memorandum</span></h1>
      <p>${subject.name}</p>
      <p>${terms.fundName}</p>
      <div>${terms.offeringSizeLabel}</div>
    </div>
    ${footer(1,'Cover')}
  </article>`;
}

function notices({terms,track}) {
  return `${banner('Important notice',legend)}
    <div class="pp-copy">
      ${block('Purpose of this sample',`<p>${DISCLAIMER}</p><p>This sample does not collect investor details, accept subscriptions or process funds.</p>`)}
      ${block('Offering legend',`<p>${terms.fundName}</p>${facts([
        ['Structure',terms.structure],['Eligible investors',terms.investorEligibility],['Transfer restrictions',sentence(terms.liquidity)]
      ])}<p>${terms.offeringType}.</p>`)}
      ${block('Forward-looking information',`<p>Operating cash flows, sale proceeds and distributions reflect the deal model’s assumptions. Changes in leasing, operating costs or exit pricing could produce different results. The risk factors and conflicts of interest describe specific exposures.</p>`)}
      ${block('Performance information',`<p>${track.disclaimer} The projected returns in this memorandum relate only to the proposed acquisition.</p>`)}
    </div>`;
}

function contents({terms}) {
  return `<div class="contents-art">${photo('site',`Illustrative aerial view of ${subject.name}`)}
    <div>${label(subject.submarket)}<h3>${subject.name}</h3></div></div>
    <div class="pp-index">${sections.map(([,title],i)=>
      `<button type="button" data-page="${i+1}"><strong>${ordinal(i+1)}</strong><span>${title}</span></button>`).join('')}</div>
    <div class="pp-index-caption">${terms.fundName}</div>`;
}

function summary({terms,uses,projection,wf}) {
  const {metrics,exit}=projection;
  return `${banner('Proposed acquisition',terms.investment)}
    ${stats([['LP offering',usd(terms.offeringSize)],['Projected LP IRR',pct(wf.lp.irr)],['LP multiple',multiple(wf.lp.multiple)],['Target hold',terms.holdPeriodYears+' years']])}
    ${block('Partnership and strategy',`<p>${terms.fundName} would acquire ${subject.name} from ${subject.owner}. The plan calls for leasing the vacant suite, renewing existing leases or replacing tenants at market rents, and selling the property after the projected hold.</p>`)}
    <div class="columns">
      ${block('Acquisition',facts([
        ['Purchase price',usd(uses.purchasePrice)],['Price per SF',money(uses.purchasePricePsf)],['Trailing cap rate',pct(uses.goingInCapRateT12)],['Senior loan',usd(uses.loanAmount)],['Total equity',usd(terms.capital.total)],['Target closing',date(terms.targetClosing)]
      ]))}
      ${block('Modeled performance',facts([
        ['Going-in cap on projected NOI',pct(metrics.goingInCapRate)],['Unlevered IRR',pct(metrics.unleveredIrr)],['IRR before promote',pct(metrics.leveredIrrBeforePromote)],['Minimum DSCR',multiple(metrics.minDscr)],['Exit cap rate',pct(exit.exitCap)],['Modeled sale',date(exit.exitDate)]
      ]))}
    </div>
    ${block('Capital and distributions',`<p>The general partner would invest ${usd(terms.capital.gpCoInvest)} alongside limited partners. The waterfall allocates cash first to capital and the ${pct(terms.preferredReturn)} preferred return. Subsequent tiers share the proceeds with the general partner through a promote.</p>`)}
    ${note('Affiliated transfer',conflictsOfInterest[0].text)}`;
}

function highlights({terms,uses,projection,assumptions:a}) {
  const lease = projection.suiteSummary.find(s=>s.suite===a.vacantLeaseUp.suite);
  const event = lease.events[0];
  return `<div class="pp-panorama">${photo('cover',`Illustration of ${subject.name}`)}</div>
    ${list([
      {title:'In-place income',text:`${subject.highlights[0]}. Annual base rent at the property is ${usd(subject.inPlaceAnnualBaseRent)}.`},
      {title:'Lease-up opportunity',text:`The model assumes a new lease for suite ${lease.suite} covering ${n(lease.sf)} SF from ${date(event.date)} at ${money(event.ratePsf)} per SF.`},
      {title:'Rent at rollover',text:`${subject.highlights[1]}. The underwriting assumes annual market rent growth of ${pct(a.marketRentGrowth)}.`},
      {title:'Capital set aside for leasing',text:`The budget includes ${usd(uses.capexReserve)} for capital work, tenant improvements and leasing commissions. The initial capital program totals ${usd(a.initialCapexProgram)}.`},
      {title:'Debt structure',text:`The senior loan carries a fixed rate of ${pct(a.loan.rate)}. Interest-only payments run for ${a.loan.ioMonths} months before amortization begins.`},
      {title:'Sponsor participation',text:`The GP co-investment represents ${pct(terms.gpCoInvestPct)} of equity. The GP participates alongside LPs in proportion to contributed capital and may earn a promote.`}
    ],'highlights')}`;
}

function tiers(terms) {
  return table(['Tier','Distribution rule','Investor share','GP promote'],
    terms.waterfallTiers.map(t=>[ordinal(t.tier),t.label,pct(t.investorShare),pct(t.gpPromoteShare)]),'pp-rules',[0,1]);
}

function termsPage({terms:t,projection}) {
  const {fees:f}=t;
  const {feeSummary:fees}=projection;
  return `<p class="intro"><strong>${t.fundName}</strong><br>${t.structure} · ${t.investorEligibility}</p>
    ${stats([['Limited partners (LPs)',usd(t.offeringSize)],['Minimum commitment',usd(t.minimumCommitment)],['Preferred return',pct(t.preferredReturn)]])}
    ${facts([
      ['General partner (GP)',t.generalPartner],
      ['GP co-investment',usd(t.capital.gpCoInvest)+' · '+pct(t.gpCoInvestPct)+' of equity'],
      ['Target closing and hold',date(t.targetClosing)+' · '+t.holdPeriodYears+' years'],
      ['Preferred return',pct(t.preferredReturn)+' · '+t.prefCompounding],
      ['Distributions',sentence(t.distributionFrequency)],['Liquidity',sentence(t.liquidity)],
      ['Reporting',t.reporting]
    ])}
    ${block('Sponsor fees',table(['Fee','Rate','Basis','Projected total'],[
      ['Acquisition',pct(f.acquisitionFeePct),f.acquisitionFeeBasis,usd(fees.acquisitionFee)],
      ['Asset management',pct(f.assetManagementFeePct),f.assetManagementFeeBasis,usd(fees.assetManagementFees)],
      ['Disposition',pct(f.dispositionFeePct),f.dispositionFeeBasis,usd(fees.dispositionFee)],
      ['Total excluding promote','','',usd(fees.totalFeesExcludingPromote)]
    ],'totals pp-fees',[0,2]))}
    ${block('Distribution tiers',tiers(t)+`<p class="small">${t.waterfallNotes}</p>`)}`;
}

function sponsor({terms,track}) {
  return `<p class="intro">${terms.sponsor} sponsors the partnership. ${terms.generalPartner} serves as general partner.</p>
    ${stats([['Realized deals',n(track.deals)],['Equity invested',usd(track.totalEquity)],['Pooled IRR',pct(track.pooledIrr)],['Pooled multiple',multiple(track.pooledMultiple)]])}
    ${block('Realized investments',table(['Property and market','Acquired / sold','Equity','Distributions','LP IRR','Multiple'],
      history.map(r=>[`<strong>${r.name}</strong><small>${r.market} · ${n(r.sf)} SF</small>`,`${r.acquiredYear} / ${r.soldYear}`,usd(r.equityInvested),usd(r.totalDistributions),pct(r.realizedIrr),multiple(r.equityMultiple)])
      .concat([['Pooled result',track.years,usd(track.totalEquity),usd(track.totalDistributions),pct(track.pooledIrr),multiple(track.pooledMultiple)]]),'totals pp-track')+
      `<p class="small">${history[0].returnBasis}.</p>`)}
    ${block('Operating history',`<div class="pp-history">${history.map(r=>`<p><strong>${r.name}</strong>${sentence(r.note).replace('Underperformed: ','Underperformed after ')}</p>`).join('')}</div>`)}
    <p class="pp-warning">${track.disclaimer}</p>`;
}

function property({terms,projection,assumptions:a}) {
  const s=subject, lease=projection.suiteSummary.find(r=>r.suite===a.vacantLeaseUp.suite);
  return `<div class="pp-location">${neighborhood(s.name,'industrial',['Freight interchange','Regional airport','Business park'])}
      <p class="small">${s.address} · Illustrative nearby landmarks</p></div>
    ${stats([['Rentable SF',n(s.rentableSf)],['Buildings',n(s.buildings)],['Occupied',pct(s.occupancy)],['Vacant SF',n(s.vacantSf)]])}
    <div class="columns">
      ${block('Physical profile',facts([
        ['Year built',s.yearBuilt],['Site area',n(s.siteAcres)+' acres'],['Construction',s.construction],['Clear height',s.clearHeightFt+' ft'],['Dock / grade doors',s.dockDoors+' / '+s.gradeDoors],['Parking spaces',n(s.parkingSpaces)]
      ]))}
      ${block('Operating profile',facts([
        ['Tenants',n(s.tenants)],['Occupied SF',n(s.occupiedSf)],['Annual base rent',usd(s.inPlaceAnnualBaseRent)],['In-place rent / SF',money(s.avgInPlaceRentPsf)],['Trailing NOI',usd(s.inPlaceNoi)],['Trailing period',s.t12.period]
      ]))}
    </div>
    ${block('Business plan',`<p>The initial program allocates ${usd(a.initialCapexProgram)} over ${a.initialCapexMonths} months. The model assumes a ${a.vacantLeaseUp.termYears}-year lease for suite ${lease.suite} beginning ${date(lease.events[0].date)}, with ${usd(lease.events[0].leasingCost)} in leasing costs.</p>
      <p>At rollover, the plan assumes a ${pct(a.renewalProbability)} renewal probability and ${a.downtimeMonths} months of downtime for replacement tenants. New leases run ${a.newLeaseTermYears} years with ${pct(a.newLeaseEscalation)} annual rent increases.</p>`)}
    ${note('Property management',terms.propertyManager)}`;
}

function marketPage({assumptions:a}) {
  const m=market, s=m.summary;
  return `<p class="intro"><strong>${m.name}</strong> · ${m.market} · ${m.asOfQuarter} · ${n(m.inventorySf)} SF</p>
    ${stats([['Vacancy',pct(s.vacancyRate.current)],['Asking rent / SF',money(s.askingRentPsfNnn.current)],['Net absorption, SF',n(s.netAbsorptionSf.current)],['In progress, SF',n(s.underConstructionSf.current)]])}
    <div class="columns pp-trends">
      ${block('Vacancy rate',trend('Quarterly vacancy',m.quarters,m.vacancyRate,v=>v.toLocaleString('en-US',{style:'percent',minimumFractionDigits:1})))}
      ${block('Asking rent per SF, NNN',trend('Quarterly asking rent',m.quarters,m.askingRentPsfNnn,money))}
    </div>
    <p>${m.narrative.join(' ')}</p>
    ${block('Quarterly supply and demand',table(['Quarter','Vacancy','Rent / SF','Absorption, SF','Deliveries, SF','Construction, SF'],
      m.quarters.map((q,i)=>[q,pct(m.vacancyRate[i]),money(m.askingRentPsfNnn[i]),n(m.netAbsorptionSf[i]),n(m.deliveriesSf[i]),n(m.underConstructionSf[i])]),'totals pp-market'))}
    ${note('Underwriting assumptions',`Modeled market rent is ${money(a.marketRentPsf)} per SF on ${date(a.marketRentBaseDate)}, growing ${pct(a.marketRentGrowth)} annually.`)}`;
}

function capital({uses:u,assumptions:a}) {
  const ledger=(name,rows,total)=>table([name,'Amount','Share'],
    rows.map(r=>[r.label,usd(r.amount),pct(r.pctOfTotal)]).concat([[`Total ${name.toLowerCase()}`,usd(total),'']]),'totals pp-ledger');
  return `${stats([['Total sources',usd(u.totalSources)],['Total uses',usd(u.totalUses)],['Closing balance',u.balanced?'Balanced':'Review']])}
    <div class="pp-sources">
      <div class="pp-bar" aria-hidden="true">${u.sources.map(r=>`<div style="flex:${r.pctOfTotal}"></div>`).join('')}</div>
      ${ledger('Sources',u.sources,u.totalSources)}
    </div>
    ${ledger('Uses',u.uses,u.totalUses)}
    <div class="columns">
      ${block('Capitalization',facts([['Debt to purchase price',pct(a.loan.ltv)],['Equity before rounding',usd(u.requiredEquityBeforeRounding)],['Funded equity',usd(u.totalEquity)]]))}
      ${block('Reserves',facts([['Initial capital program',usd(a.initialCapexProgram)],['Minimum working capital',usd(a.workingCapitalMin)],['Funded working capital',usd(u.workingCapital)]]))}
    </div>
    ${note('Reconciliation',sentence(u.notes))}`;
}

function returns({projection:p,wf,sensitivity:grid}) {
  const years=p.years;
  const annual=(title,key,format=usd)=>[title,...years.map(y=>format(y[key]))];
  const annualRows=[
    annual('Avg. occupancy','avgOccupancy',pct),annual('Base rent','baseRent'),
    annual('Recoveries','recoveries'),annual('Less credit loss','vacancyCreditLoss'),
    annual('Revenue','revenue'),annual('Less operating costs','opex'),annual('Net operating income','noi'),
    annual('Less debt service','debtService'),annual('Less capital costs','capex'),
    annual('Reserve draw','reserveDraw'),annual('Less asset mgmt. fee','assetManagementFee'),
    annual('Operating cash flow','cashFlowBeforeDistributions'),
    ['Equity incl. sale',...p.cashFlows.total.slice(1).map(usd)],
    ['LP cash flow',...wf.lp.cashFlows.slice(1).map(money)],
    annual('Debt coverage','dscr',multiple),annual('Cash on cash','cashOnCash',pct)
  ];
  const matrix=grid.rows.map(({rentGrowth,cells})=>[pct(rentGrowth),...cells.map(cell=>{
    const base=cell.exitCap===grid.base.exitCap && rentGrowth===grid.base.rentGrowth;
    return base?`<strong class="pp-base">${pct(cell.lpIrr)}</strong>`:pct(cell.lpIrr);
  })]);
  return `${stats([['LP net IRR',pct(wf.lp.irr)],['LP multiple',multiple(wf.lp.multiple)],['LP profit',money(wf.lp.profit)],['Exit cap',pct(p.exit.exitCap)]])}
    ${block('Annual cash flow',table(['USD',...years.map(y=>y.label)],annualRows,'pp-annual')+
      `<p class="small">Initial equity at close is ${usd(wf.periods[0].contribution)}. The final year includes ${usd(p.exit.exitDistributable)} in additional proceeds from the sale and reserve releases.</p>`)}
    ${block('LP IRR sensitivity',`<p class="pp-cap">Annual market rent growth by row and exit cap rate by column. Brass marks the base case.</p>`+
      table(['Rent growth',...grid.exitCaps.map(pct)],matrix,'pp-sensitivity'))}
    <p class="small">Projected returns reflect the model’s assumptions. Actual cash flow and sale proceeds may differ.</p>`;
}

function distributions({terms:t,wf:w}) {
  const periods=w.periods.slice(1);
  const closing=w.periods[0], final=periods.at(-1);
  return `${stats([['Distributable cash',usd(w.totals.distributable)],['LP distributions',money(w.lp.distributed)],['GP promote',money(w.gp.promote)]])}
    ${block('Allocation rules',tiers(t)+`<p class="small">${t.waterfallNotes}</p>`)}
    ${block('Cash by tier and year',table(['Period',...t.waterfallTiers.map(tier=>'Tier '+tier.tier),'Distributable'],
      periods.map(row=>[row.label,...row.tiers.map(tier=>money(tier.cash)),money(row.distributable)]),'pp-payout'))}
    ${block('Distributions by recipient',table(['Period','LPs','GP co-investment','GP promote','Total'],
      [...periods.map(r=>[r.label,money(r.lp),money(r.gpCoInvest),money(r.gpPromote),money(r.allocatedTotal)]),
       ['Full hold',money(w.lp.distributed),money(w.gp.coInvestDistributions),money(w.gp.promote),money(w.totals.distributable)]],'totals pp-payout'))}
    ${note('Cash at closing and exit',`LPs contribute ${usd(closing.lpContribution)} and the GP contributes ${usd(closing.gpContribution)}. The promote begins in year ${w.diagnostics.firstPromotePeriod} at tier ${w.totals.highestTierReached}. Final-year GP distributions total ${money(final.gpTotal)}.`)}`;
}

function risks() {
  return `${list(riskFactors,'pp-risks')}`;
}

function conflicts({terms:t}) {
  return `${block('Related parties',facts([['Seller',subject.owner],['Proposed buyer',t.fundName],['Sponsor',t.sponsor],['Property manager',t.propertyManager]]))}
    ${list(conflictsOfInterest,'pp-conflicts')}`;
}

function taxes({terms}) {
  return `${banner('Scope of this discussion',taxConsiderations.note)}
    ${list(taxConsiderations.topics,'pp-tax')}
    ${note('Reporting schedule',terms.reporting+'.')}`;
}

function subscription({terms}) {
  return `${stats([['Minimum commitment',usd(terms.minimumCommitment)],['Target close',date(terms.targetClosing)],['LP interests',usd(terms.offeringSize)]])}
    ${list(subscriptionSteps,'pp-steps')}
    ${note('Sample procedure only',`No subscriptions or transfers are accepted through this demo. ${terms.investorEligibility}.`)}`;
}

function appendix({projection:p,assumptions:a}) {
  const {loan}=a, e=p.exit;
  return `${block('Financing assumptions',`<div class="columns">
      ${facts([['Lender',loan.lender],['Loan to value',pct(loan.ltv)],['Fixed rate',pct(loan.rate)]])}
      ${facts([['Term',loan.termYears+' years'],['Interest only',loan.ioMonths+' months'],['Amortization',loan.amortYears+' years']])}</div>
      <p class="small">${loan.prepayment}.</p>`)}
    ${block('Annual debt schedule',table(['Period','Interest','Principal','Debt service','Ending balance','Debt yield'],
      p.years.map(y=>[y.label,usd(y.interest),usd(y.principal),usd(y.debtService),money(y.endingLoanBalance),pct(y.debtYield)]),'pp-debt'))}
    ${block('Leasing and operating assumptions',`<div class="columns">
      ${facts([['Renewal TI / SF',money(a.tiRenewalPsf)],['New lease TI / SF',money(a.tiNewPsf)],['Renewal commission',pct(a.lcRenewalPct)],['New lease commission',pct(a.lcNewPct)]])}
      ${facts([['Operating expense growth',pct(a.opexGrowth)],['Property management',pct(a.managementFeePct)],['Credit loss',pct(a.creditLossPct)],['Capital reserve / SF',money(a.capitalReservePsf)]])}</div>`)}
    ${block('Exit proceeds',`<div class="columns">
      ${facts([['Sale date',date(e.exitDate)],['Forward NOI',usd(e.forwardNoi)],['Exit cap rate',pct(e.exitCap)],['Gross sale price',usd(e.grossSalePrice)],['Sale costs',usd(e.saleCosts)],['Disposition fee',usd(e.dispositionFee)]])}
      ${facts([['Loan payoff',usd(e.loanPayoff)],['Net sale proceeds',usd(e.netSaleProceeds)],['Reserve release',usd(e.reserveRelease)],['Working capital release',usd(e.workingCapitalRelease)],['Distributable at exit',usd(e.exitDistributable)],['Gross price / SF',money(e.grossSalePricePsf)]])}</div>`)}
    <p class="small">Source documents include the demo deal model, term sheet, sponsor track record and property research. All amounts are in US dollars.</p>`;
}

export async function generateBook(step=()=>{}) {
  const property='Solara · '+subject.name;
  await step('Connect the deal model and term sheet',property);
  const assumptions=ppm.DEFAULT_PPM_ASSUMPTIONS;
  const uses=ppm.sourcesAndUses();
  const terms=ppm.buildTerms(uses);
  await step('Review the sponsor track record and business plan',property);
  const track=ppm.trackRecordSummary();
  await step('Reconcile sources and uses and load projections',property);
  const projection=ppm.projections(assumptions,uses);
  await step('Illustrate the waterfall and LP IRR sensitivity',property);
  const wf=ppm.waterfall(projection.cashFlows.total,terms);
  const sensitivity=ppm.lpIrrSensitivity();
  await step('Assemble the memorandum and disclosures',property);
  const data={terms,assumptions,uses,track,projection,wf,sensitivity};
  const pages=sections.map(([title,,,render],i)=>{
    const html=render(data);
    return {title,html:i===0?html:interior(i+1,html)};
  });
  return {pages,property,summary:`${property} · ${pages.length} pages · ${usd(uses.lpEquity)} LP equity · ${pct(wf.lp.irr)} projected LP IRR. ${legend}`};
}
