import { bov, DEMO_DATE, DISCLAIMER } from './bov-ppm-logic.js';
import { aerial, streetMap, trend, rollover } from './bov-graphics.js';

const {subject:s, rentRoll, salesComps, leaseComps, marketOverview:market, buyerPool, marketingPlan, advisoryTeam} = bov;
const team = advisoryTeam.map(m=>m.name).join(' · ');
const n = value => value.toLocaleString('en-US');
const usd = value => '$'+n(value);
const psf = value => '$'+value.toFixed(2);
const mil = value => '$'+(value/1e6).toFixed(1)+'M';
const pct = (value,digits=2) => (value*100).toFixed(digits)+'%';
const date = (iso,style='short') => new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{
  timeZone:'UTC',month:style==='long'?'long':'short', day:'numeric',year:style==='brief'?undefined:'numeric'
});
const ordinal = i=>String(i).padStart(2,'0');
const eyebrow = label=>`<div class="eyebrow">${label}</div>`;
const panel = (label,copy)=>`<div class="note-panel">${eyebrow(label)}<p>${copy}</p></div>`;
const facts = pairs=>`<dl class="facts">${pairs.map(([key,v])=>`<div><dt>${key}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const kpis = items=>`<div class="metrics">${items.map(([key,v])=>`<div>${eyebrow(key)}<strong>${v}</strong></div>`).join('')}</div>`;
const photo = (name,alt)=>`<img src="/assets/bov-${name}.webp" alt="${alt}">`;
// All values and HTML fragments below are local, deterministic demo content.
function table(headings,rows,left=[0],cls='') {
  const cell=(v,i,tag)=>`<${tag}${tag==='th'?' scope="col"':''}${left.includes(i)?' class="left"':''}>${v}</${tag}>`;
  return `<table class="${cls}"><thead><tr>${headings.map((v,i)=>cell(v,i,'th')).join('')}</tr></thead>
    <tbody>${rows.map(row=>`<tr>${row.map((v,i)=>cell(v,i,'td')).join('')}</tr>`).join('')}</tbody></table>`;
}
const sections = [
  ['Cover','Broker Opinion of Value',''],
  ['Confidentiality','Confidentiality and scope','Mandate'],
  ['Contents','Contents','Guide to the book'],
  ['Opinion of value','Executive summary and opinion of value','Valuation'],
  ['Investment highlights','Investment highlights','Property'],
  ['Property overview','Property overview','Property'],
  ['Rent roll and WALT','Rent roll and lease rollover','Tenancy'],
  ['Lease comps','Lease comparables','Tenancy'],
  ['Comp screen','Sales comparison screen','Sales evidence'],
  ['Sales comps','Selected sales comparables','Sales evidence'],
  ['3D aerial','Sales prices per square foot','Sales evidence'],
  ['All sales','All comparable sales in 3D and plan view','Sales evidence'],
  ['Market overview','Market overview','Research'],
  ['Pricing and cap rate','Pricing and cap rate sensitivity','Valuation'],
  ['Buyer pool','Buyer pool','Sale strategy'],
  ['Marketing plan','Marketing plan','Sale strategy'],
  ['Advisory team','Valuation narrative and advisory team','Sale strategy']
];

function interior(page,content) {
  const [short,title,group]=sections[page-1];
  return `<article class="sheet p${page}" aria-label="${page}. ${title}">
    <div class="running"><span>Blackwater Partners</span>${eyebrow(s.name)}</div>
    <div class="heading"><div>${eyebrow(group)}<h2>${title}</h2></div><span>${ordinal(page)}</span></div>
    <div class="content">${content}</div>
    <footer><span>Confidential | Demo sample, fictional data</span><span>${team}</span><span>${short}<b>${page} / ${sections.length}</b></span></footer>
  </article>`;
}

function cover() {
  return `<article class="sheet cover" aria-label="Cover">
    ${photo('cover','Illustrative view of the property at golden hour')}
    <div class="cover-top"><strong>Blackwater Partners</strong>${eyebrow('Industrial capital markets')}</div>
    <div class="cover-copy">
      ${eyebrow(sections[0][1])}
      <h1>${s.name}</h1>
      <div class="address">${s.address}</div>
      <div class="cover-bottom"><div>${date(DEMO_DATE,'long')}<br>${team}</div>
        <div>Sample generated from demo data<br>Illustrative architectural rendering</div></div>
    </div>
  </article>`;
}

function notice() {
  return `<div class="statement">${eyebrow('Prepared for ownership')}<h3>${s.owner}</h3>
    <p>${s.name} · ${s.address}</p></div>
    <div class="columns notice-copy"><div>
      <h3>Confidential use</h3>
      <p>Blackwater Partners prepared this broker opinion of value for the owner’s internal review. The book describes a potential sale of the property as of ${date(DEMO_DATE,'long')}.</p>
      <p>Keep this material within the review team. The proposed outreach schedule assumes that ownership has reviewed the pricing guidance and cleared the materials for release.</p>
      <h3>Basis of the opinion</h3>
      <p>The analysis uses the rent roll as of ${date(DEMO_DATE)}, the trailing operating statement for ${s.t12.period}, lease and sale records, and local market research. All amounts are in US dollars.</p>
    </div><div>
      <h3>Limits of the analysis</h3>
      <p>This is a broker’s estimate. It does not constitute an appraisal, a commitment to purchase or a guarantee of results. Verify the leases, property condition and operating records before relying on any indication of value.</p>
      <p>Contract prices can change before closing. Buyer interest, bids and the marketing calendar illustrate a possible process. Renderings and schematic maps illustrate the sample and do not establish property boundaries.</p>
      <h3>Sample generated from demo data</h3><p>${DISCLAIMER}</p>
    </div></div>`;
}

function contents() {
  const links = sections.map(([,title],i)=>`<button data-page="${i+1}"><span>${title}</span><strong>${ordinal(i+1)}</strong></button>`);
  return `<div class="contents-art">${photo('site','Illustrative aerial of the industrial property')}<div>${eyebrow(s.submarket)}<h3>${s.city}, ${s.state}</h3></div></div>
    <div class="contents-links">${links.slice(1,2).join('')}${links.slice(3).join('')}</div>`;
}

function executive(price,walt) {
  const r=price.reconciliation, t=s.t12;
  const row = m=>[m.label,usd(m.revenue),usd(m.recoveries),usd(m.opex),usd(m.noi)];
  return `<div class="opinion">
      <div>${eyebrow('Selected value')}<strong>${usd(r.point)}</strong></div>
      <div>${eyebrow('Value range')}<strong>${mil(r.low)} to ${mil(r.high)}</strong></div>
      <div>${eyebrow('Value per SF')}<strong>${psf(r.impliedPricePerSf)}</strong></div>
      <div>${eyebrow('Implied cap')}<strong>${pct(r.impliedCapRate)}</strong></div>
    </div>
    ${kpis([['Rentable SF',n(s.rentableSf)],['Occupancy',pct(s.occupancy,1)],['Tenants',s.tenants],['WALT by rent',walt.rent+' years'],['T12 NOI',usd(price.noi)]])}
    <div class="executive-grid">
      <div><h3>Trailing income statement</h3>
      ${table(['Period','Base rent','Recoveries','Expenses','NOI'],[...t.months.map(row),row({...t.totals,label:'T12 total'})],[0],'totals compact')}
      </div>
      <div><h3>Valuation basis</h3>
      <p>At a ${pct(price.directCap.capRates.mid)} cap rate, the property’s trailing income supports ${usd(price.directCap.mid)}. The median sale price of ${psf(price.salesComparison.pricePerSf.median)} per SF indicates ${usd(price.salesComparison.mid)}.</p>
      <p>We give in-place income the greater weight because the owner can document it in the rent roll and operating statement.</p>
      ${facts([['Direct capitalization',pct(r.weights.directCap,0)],['Sales comparison',pct(r.weights.salesComparison,0)],['Valuation date',date(DEMO_DATE)]])}
      <p class="small">${t.basis}</p></div>
    </div>`;
}

function highlights(walt) {
  const titles=['Tenant mix','Rent potential','Loading and clearance','Available space','Construction','Remaining lease term'];
  const lines = [...s.highlights.map(t=>t.replace('; largest','. The largest')+'.'),
    `Weighted average lease term is ${walt.rent} years by base rent and ${walt.sf} years by leased area. Both measures exclude vacancy.`];
  return `<div class="highlights">${lines.map((line,i)=>`<div><span>${ordinal(i+1)}</span><div><h3>${titles[i]}</h3><p>${line}</p></div></div>`).join('')}</div>
    <div class="highlights-art">${photo('cover','Illustrative street elevation and loading area')}</div>`;
}

function property() {
  return `<div class="property-art">${photo('site','Illustrative aerial of the property')}
    ${photo('cover','Illustrative view of the front office and dock doors')}<small>Illustrative renderings of ${s.name}</small></div>
    <div><h3>${s.subtype}</h3><p>${s.address}</p>
    ${facts([['Market',s.market],['Submarket',s.submarket],['Year built',s.yearBuilt],['Buildings',s.buildings],
      ['Rentable area',n(s.rentableSf)+' SF'],['Land area',n(s.siteAcres)+' acres'],['Site coverage',pct(s.siteCoverage,1)],
      ['Construction',s.construction],['Clear height',s.clearHeightFt+' ft'],['Dock-high / grade doors',s.dockDoors+' / '+s.gradeDoors],
      ['Parking',n(s.parkingSpaces)+' spaces'],['Fire protection',s.sprinklers],['Power',s.power],['Zoning',s.zoning]])}</div>`;
}

function tenancy(walt,schedule) {
  const first = schedule.rows.find(r=>r.leasesExpiring);
  return `${kpis([['Occupied SF',n(s.occupiedSf)],['Vacant SF',n(schedule.vacant.sf)],['Annual rent',usd(s.inPlaceAnnualBaseRent)],['WALT by rent',walt.rent+' years'],['WALT by SF',walt.sf+' years']])}
    ${table(['Suite','Tenant','SF','Rent / SF','Annual rent','Increase','Start','Expiry'],
      rentRoll.map(r=>[r.suite,r.tenant,n(r.sf),r.expiry?psf(r.baseRentPsf):'N/A',usd(r.annualRent),
        r.expiry?pct(r.escalationPct,1):'N/A',r.start?date(r.start):'N/A',r.expiry?date(r.expiry):'N/A']),[0,1])}
    <div class="rollover"><div><h3>Leased area expiring by year</h3>${rollover(schedule.rows)}</div>
      <div>${panel('First rollover',`${first.tenants.map(t=>t.tenant).join(', ')} accounts for ${n(first.sfExpiring)} SF expiring in ${first.year}, or ${pct(first.pctOfLeasedSf,1)} of leased space.`)}
      <p class="small">Weighted average lease term (WALT) excludes the vacant suite. Contract rents are annual triple-net rates as of ${date(DEMO_DATE)}.</p></div>
    </div>`;
}

function leasing(stats) {
  const outside = leaseComps.filter(l=>l.market!==stats.market);
  return `${kpis([['In-place / SF',psf(s.avgInPlaceRentPsf)],['Median / SF',psf(stats.medianRentPsf)],['Weighted / SF',psf(stats.sfWeightedRentPsf)],['In place vs. median',pct(stats.inPlaceVsMedian,1)],['Market leases',stats.count]])}
    ${table(['ID','Property','City','Signed','SF','Rent / SF','Term¹','Free¹','TI / SF','Source'],
      leaseComps.map(l=>[l.id,l.name,l.city,date(l.leaseDate),n(l.sf),`<strong>${psf(l.rentPsf)}</strong>`,l.termMonths,l.freeRentMonths,psf(l.tiPsf),l.source]),[0,1,2,9],'leases')}
    <div class="columns lease-read">
      ${panel('Rent positioning',`Starting rents in ${stats.market} range from ${psf(stats.minRentPsf)} to ${psf(stats.maxRentPsf)} per SF. Current rent at the property falls below the low end of that range.`)}
      <div><p>¹ Term and free rent are in months. TI is the tenant improvement allowance. Rent is annual, triple net (NNN), before concessions.</p>
      <p>${outside.map(l=>l.id+' in '+l.city).join(', ')} is shown for context. Only ${stats.market} leases enter the summary.</p></div>
    </div>`;
}


function screening(screen) {
  const {counts,funnel,excluded}=screen;
  const reasons = new Map();
  for (const row of excluded) {
    if(!reasons.has(row.reason)) reasons.set(row.reason,[]);
    reasons.get(row.reason).push(row.comp.id);
  }
  return `<div class="funnel"><h3>${counts.universe} sales screened to ${counts.selected}</h3>
    ${funnel.map(f=>`<div class="stage"><div><strong>${f.label}</strong><span>${f.remaining} kept</span></div>
      <div class="track"><i style="width:${f.remaining/counts.universe*100}%"></i></div>
      <div class="small">${f.rule.replace('; under','. Under')}</div></div>`).join('')}</div>
    <div><h3>Exclusions by comp ID</h3>
    ${table(['Comp ID','First failed criterion'],[...reasons].map(([reason,ids])=>[ids.join(', '),reason]),[0,1],'reasons')}
    <p class="small">Each of the ${counts.excluded} excluded records appears once. IDs follow the source records through the sales table, aerial view and map.</p></div>`;
}

function sales(screen,price) {
  const stats=price.salesComparison, contract=screen.selected.find(c=>c.underContract);
  return `<p class="intro">The ${screen.counts.selected} most comparable transactions are listed in similarity order. Use the comp ID to find each sale in the aerial view and street map.</p>
    ${table(['ID','Property and city','Sale or contract','SF','Price','Price / SF','Cap rate','Source'],
      screen.selected.map(c=>[c.id,`<strong>${c.name}</strong><small>${c.city} · ${c.propertyType}</small>`,
        `${date(c.closeDate||c.contractDate)}<small class="${c.underContract?'flag':''}">${c.status}</small>`,n(c.sf),usd(c.salePrice),
        `<strong>${psf(c.pricePerSf)}</strong>`,pct(c.capRate),c.source]),[0,1,2,7],'sales')}
    ${kpis([['Low / SF',psf(stats.pricePerSf.min)],['Mean / SF',psf(stats.pricePerSf.mean)],
      ['Median / SF',psf(stats.pricePerSf.median)],['High / SF',psf(stats.pricePerSf.max)],['Mean cap',pct(stats.capRate.mean)]])}
    ${panel('Under contract',`The listing broker confirmed the contract price for ${contract.name} (comp ${contract.id}). Closing is expected on ${date(contract.expectedCloseDate)}. Terms may change before closing.`)}`;
}

function saleDetails(screen) {
  return Object.fromEntries(salesComps.map(c=>{
    const match=screen.selected.find(item=>item.id===c.id);
    const reason=screen.excluded.find(row=>row.comp.id===c.id)?.reason;
    return [c.id,`<div class="sale-title">${eyebrow('Comp '+c.id+' · '+c.status)}
      <h2 id="sale-name">${c.name}</h2><p>${c.address}</p></div>
      ${facts([['Type',c.propertyType],['Submarket',c.submarket],['Area',n(c.sf)+' SF'],
        [c.underContract?'Contracted':'Closed',date(c.closeDate||c.contractDate)],
        [c.underContract?'Contract price':'Sale price',usd(c.salePrice)],['Price per SF',psf(c.pricePerSf)],
        ['Cap rate',pct(c.capRate)+(c.capRateConfirmed?'':' (unconfirmed)')],['Source',c.source],
        ['Data quality score',c.dataQuality]])}
      ${match?panel('Selected',`Similarity rank ${match.rank} with a score of ${match.similarityScore}. ${c.underContract?'The sale is under contract and has yet to close.':''}`):panel('Excluded',reason)}`];
  }));
}

function massing(tints,selected,comps) {
  const colors=new Map(tints.items.map(t=>[t.id,t.color]));
  return `<div>
    <div class="aerial">${aerial(comps,tints,selected,s)}</div>
    <p class="small">The model assigns a price band to each sale. Footprints and relative positions are illustrative.</p>
    </div>
    <div class="sale-cards"><h3>${comps.length} selected sales</h3>
      ${comps.map(c=>`<button type="button" data-sale="${c.id}">
        <span style="background:${colors.get(c.id)}">${c.id}</span>
        <span><strong>${c.name}</strong><small>${c.underContract?'Under contract':c.city} · ${n(c.sf)} SF</small></span>
        <b>${psf(c.pricePerSf)}<small>per SF</small></b></button>`).join('')}
      <p class="small screen-tip">Select a property to inspect its price, source and screening result.</p>
    </div>`;
}

function map(tints,selected) {
  return `<div class="comparison-maps">
      <div><h3>3D view · price per SF</h3>${aerial(salesComps,tints,selected,s)}</div>
      <div><h3>Plan view · street grid</h3>${streetMap(salesComps,s,selected)}</div>
    </div>
    <div class="sales-legend">${tints.legend.map(t=>`<span><i style="background:${t.color}"></i>${t.label.replace(' per SF','')} · ${t.count} sales</span>`).join('')}</div>
    <p class="small">The numbers match the same sales in both views. Filled markers identify the ${selected.size} selected sales. S marks the subject. The grid shows relative locations. Outlying sales appear at the edges.</p>
    <p class="small screen-tip">Select any of the ${salesComps.length} sales in either view to see its details.</p>`;
}

function research() {
  const summary=market.summary;
  const chart=(title,values,format)=>`<div><h3>${title}</h3>${trend(title,market.quarters,values,format)}</div>`;
  return `<p class="intro">${market.name} · ${market.market} · ${market.asOfQuarter}</p>
    ${kpis([['Inventory (SF)',n(market.inventorySf)],['Vacancy',pct(summary.vacancyRate.current,1)],['Asking rent / SF',psf(summary.askingRentPsfNnn.current)],['Net absorption (SF)',n(summary.netAbsorptionSf.current)],['In construction (SF)',n(summary.underConstructionSf.current)]])}
    <div class="columns trends">${chart('Vacancy rate',market.vacancyRate,v=>pct(v,1))}${chart('Annual asking rent per SF, NNN',market.askingRentPsfNnn,psf)}</div>
    <div class="market-read">${market.narrative.map((p,i)=>`<div>${eyebrow(['Availability','New supply','Rent growth'][i])}<p>${p}</p></div>`).join('')}</div>
    <p class="small">Over the trailing four quarters, tenants absorbed ${n(summary.netAbsorptionSf.trailingFourQuarters)} SF and developers delivered ${n(summary.deliveriesSf.trailingFourQuarters)} SF. ${market.note}</p>`;
}

function pricing(price) {
  const {directCap:dc,salesComparison:sc,reconciliation:r,sensitivity:grid}=price;
  const values = obj=>[obj.low,obj.mid,obj.high].map(usd);
  const changes=grid.noiChanges.map(v=>(v>0?'+':'')+(v===0?'Base':pct(v,1)));
  return `<div class="columns reconciliation">
    <div><h3>Value indications</h3>
      ${table(['Approach','Low','Mid','High'],[
        ['Cap rate',...dc.scenarios.map(x=>pct(x.capRate))],['Direct cap',...values(dc)],
        ['Sale price / SF',...[sc.pricePerSf.q1,sc.pricePerSf.median,sc.pricePerSf.q3].map(psf)],['Sales comparison',...values(sc)],
        ['Weighted value',...values(r.unrounded)],['Opinion of value',...values(r)]],[0],'totals')}
    </div><div><h3>Reconciliation</h3>
      <p>We capitalize ${usd(price.noi)} of trailing NOI and apply the selected sales’ price per SF to ${n(price.rentableSf)} SF.</p>
      <p>${sc.method.replace('; comparability','. Comparability').replace('; low','. Low')}</p>
      ${panel('Selected value',`${pct(r.weights.directCap,0)} direct cap and ${pct(r.weights.salesComparison,0)} sales comparison give ${usd(r.point)}, rounded to the nearest ${usd(price.assumptions.roundPointTo)}.`)}
    </div></div>
    <div class="sensitivity"><div><h3>Income sensitivity</h3>
      <p>Values by cap rate and change in NOI. The marked cell holds trailing income at the central capitalization rate.</p>
      <p class="small">Each cell shows the direct cap indication before blending with comparable sales.</p></div>
      ${table(['Cap / NOI',...changes],grid.rows.map(row=>[pct(row.capRate),...row.values.map((v,i)=>
        row.capRate===dc.capRates.mid && grid.noiChanges[i]===0?`<strong class="base">${mil(v)}</strong>`:mil(v))]),[0],'matrix')}</div>
    <p class="small">${dc.capRateRationale}</p>`;
}

function buyers(r) {
  const ranked=[...buyerPool].sort((a,b)=>b.appetiteScore-a.appetiteScore);
  return `<p class="intro">Ranked by modeled appetite for the asset. Likely bid ranges apply each buyer’s pricing assumptions to the ${mil(r.point)} opinion of value.</p>
    ${table(['Rank','Potential buyer','Capital source','Appetite','Likely bid','Acquisition rationale'],
      ranked.map((b,i)=>[ordinal(i+1),`<strong>${b.name}</strong>`,b.type,b.appetiteScore,b.likelyBidLabel,b.rationale.replaceAll('; ','. ').replace(/\\. ([a-z])/g,(_,a)=>'. '+a.toUpperCase())]),
      [1,2,5],'buyers')}
    <p class="small">The appetite score orders the outreach list. These modeled ranges do not represent submitted offers or commitments.</p>`;
}

function timeline() {
  const first=marketingPlan[0],last=marketingPlan.at(-1);
  return `<div class="timeline-head"><h3>${date(first.start)} to ${date(last.end)}</h3>
    <span>Weekly targets for confidentiality agreements, tours and offers</span></div>
    <div class="timeline">${marketingPlan.map(w=>`<div class="week">
      <div class="week-id">${ordinal(w.week)}</div>
      <div><strong>${w.phase}</strong><small>${date(w.start,'brief')} to ${date(w.end,'brief')}</small></div>
      <div><strong>${w.title}</strong><small>${w.tasks[0]}</small></div>
      <div>${w.milestone}</div>
      <div class="week-kpis">${Object.values(w.kpi).map((v,i)=>`<div><strong>${v}</strong><small>${['Agreements','Tours','Offers'][i]}</small></div>`).join('')}</div>
    </div>`).join('')}</div>
    <p class="small">The proposed calendar assumes ownership releases the materials after preparation. Offer counts reflect each stage of selection.</p>`;
}

function conclusion(price,walt,schedule,stats) {
  const r=price.reconciliation;
  const largest=schedule.rows.reduce((a,b)=>a.sfExpiring>b.sfExpiring?a:b);
  const vacant=rentRoll.find(l=>!l.expiry);
  return `<div class="closing"><div>${eyebrow('Pricing recommendation')}
    <h3>${mil(r.point)} at ${psf(r.impliedPricePerSf)} per SF</h3>
    <p>We recommend using ${mil(r.low)} to ${mil(r.high)} for discussions with ownership. The direct cap and sales comparison indications converge near ${mil(r.point)}. At that price, the buyer acquires the property at an implied ${pct(r.impliedCapRate)} cap rate on trailing NOI.</p>
    <p>With ${walt.rent} years of rent-weighted term remaining, buyers will focus on renewal timing. The largest rollover comes in ${largest.year}, when ${n(largest.sfExpiring)} SF expires. Test the cost of retaining that tenant before counting on higher rents.</p>
    <p>Market leases show a median of ${psf(stats.medianRentPsf)} per SF versus ${psf(s.avgInPlaceRentPsf)} in place. Leasing the ${n(vacant.sf)} SF in Suite ${vacant.suite} would add income beyond the trailing results.</p></div>
    ${photo('site','Illustrative view of the two buildings')}</div>
    <div class="team">${advisoryTeam.map(m=>`<div>${eyebrow(m.office+' · '+m.yearsExperience+' years of experience')}
      <h3>${m.name}</h3><p>${m.title}<br>${m.role}</p><div>${m.phone}<br>${m.email}</div></div>`).join('')}</div>`;
}

export async function generateBook(step=()=>{}) {
  await step('Connect the T12 statement and rent roll',s.name);
  const walt={rent:bov.waltByRent(rentRoll).toFixed(2),sf:bov.waltBySf(rentRoll).toFixed(2)};
  const schedule=bov.rolloverSchedule(rentRoll);
  const stats=bov.leaseCompStats(leaseComps);
  const screen=bov.screenComps(salesComps,s);
  await step(`Screen ${screen.counts.universe} sales comps to ${screen.counts.selected}`,s.name);
  const price=bov.pricing(s,screen.selected);
  const selected=new Set(screen.selected.map(c=>c.id));
  await step('Build the 3D aerial and street map',s.name);
  const tints=bov.pricePerSfTint(salesComps);
  const iso=massing(tints,selected,screen.selected);
  const streets=map(tints,selected);
  await step('Write the valuation narrative',s.name);
  const narrative=conclusion(price,walt,schedule,stats);
  await step(`Assemble the ${sections.length}-page book`,s.name);
  const pages=[cover(), notice(), contents(), executive(price,walt), highlights(walt), property(),
    tenancy(walt,schedule), leasing(stats), screening(screen), sales(screen,price), iso, streets,
    research(), pricing(price), buyers(price.reconciliation), timeline(), narrative]
    .map((content,i)=>({title:sections[i][0],html:i?interior(i+1,content):content}));
  return {pages,details:saleDetails(screen),property:s.name,summary:`${s.name} · ${usd(price.reconciliation.point)} · ${pages.length} pages`};
}
