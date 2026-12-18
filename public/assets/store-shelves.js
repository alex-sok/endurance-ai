import { subtitle } from './store-subtitles.js';
import { appIcon, storeSymbol } from './store-art.js';
import { apps } from './catalog.js';
import { escapeText as safe } from './workflow-result.js';

// The first six entries in each of the four demo catalogs are already ranked.
const byIndustry = Object.groupBy(apps, app=>app.industry);
const charts = {
  'Real estate':'tower', Logistics:'truck', Construction:'build', 'Auto dealerships':'auto'
};
const leaders = Object.keys(charts).flatMap(label=>byIndustry[label].slice(0,6));
export function chartPosition(app) {
  if(!Object.hasOwn(charts,app.industry)) return;
  const index=byIndustry[app.industry].indexOf(app);
  if(index>=0 && index<6) return index+1;
}
export const category = app=>app.team||app.industry;
export const trialPill = '<span class="os-trial-pill">Free 30-day trial</span>';

const headlines = {
  're-bov-generator':'Turn a T12, rent roll and comparable sales into a 17-page broker opinion of value.',
  'lg-rfp-response':'Build a shipper bid from lane history, pricing and capacity, complete with a response workbook.',
  'cn-certified-payroll':'Check prevailing wages and fringe benefits, then prepare certified payroll for public jobs.',
  'ad-warranty-rate':'Use customer-paid repair orders to support your next warranty reimbursement rate filing.'
};

// Group small, related teams into browsable shelves. Team filters retain the original tags.
const collections = {
  'Real estate':[
    ['Acquisitions & underwriting','Acquisitions','Underwriting','Research','Investment Committee'],
    ['Capital markets & transactions','Capital Markets','Capital Raising','Dispositions','Transactions'],
    ['Asset & property management','Asset Management','Portfolio Management','Property Operations'],
    ['Funds & reporting','Fund Accounting','Investor Relations','Compliance','Executive']
  ],
  Logistics:[
    ['Shippers & brokerage','Sales','Brokerage Sales','Brokerage Pricing','Account Management','Brokerage Operations'],
    ['Carrier operations','Carrier Dispatch','Carrier Operations','Carrier Customer Service','Carrier Relations','Carrier Sales'],
    ['Finance & risk','Finance','Claims','Risk','Import Operations'],
    ['Leadership','Brokerage Leadership','Carrier Leadership','Account Leadership','Executive Leadership']
  ],
  Construction:[
    ['Field operations','Operations','Project Controls'],['Bids & preconstruction','Sales','Preconstruction','Risk'],
    ['Project accounting & finance','Payroll','Finance','Project Accounting'],['Executive','Executive']
  ],
  'Auto dealerships':[
    ['Service & parts','Operations','Service','Parts','Fixed Operations'],['Sales','Sales'],
    ['Finance & accounting','Finance','Accounting'],['Executive','Executive']
  ]
};
function categoryRows(industry,list) {
  if(industry==='All apps') return Object.entries(byIndustry);
  const groups=collections[industry]||[];
  if(!groups.length) return [];
  const rows=groups.map(([title,...teams])=>[title,list.filter(app=>teams.includes(app.team))]);
  const included=new Set(rows.flatMap(([,items])=>items));
  const other=list.filter(app=>!included.has(app));
  if(other.length===1) rows[0][1].push(...other);
  else if(other.length) rows.push(['More in '+industry,other]);
  return rows;
}
export function trialButton(app,started,compact=false) {
  const label=started?'Trial started':compact?'Get':'Start free trial';
  return `<button type="button" class="os-get${compact?' os-compact':''}" data-trial="${app.id}"
    aria-label="${started?'Trial started for':'Start free trial for'} ${safe(app.name)}" ${started?'disabled':''}>${label}</button>`;
}
export function listing(app,started,rank,editorial=false) {
  return `<article class="os-listing${editorial?' os-essential':''}">
    <button type="button" class="os-open" data-preview="${app.id}" title="${safe(app.name)}">
      ${rank?`<span class="os-rank">${rank}</span>`:''}${appIcon(app.id)}
      <span class="os-copy"><strong>${safe(app.name)}</strong>
        <span class="os-subtitle">${safe(subtitle(app))}</span>
        <span class="os-card-meta"><span>${safe(category(app))}</span>${trialPill}</span>
      </span>
    </button>${trialButton(app,started,true)}
  </article>`;
}
export function shelf(title,items,style='') {
  return `<section class="os-shelf ${style}" aria-label="${safe(title)}">
    <div class="os-shelf-title"><h4>${safe(title)}</h4>
      <div class="os-arrows">
        <button type="button" data-slide="-1" aria-label="Previous in ${safe(title)}" disabled>${storeSymbol('back')}</button>
        <button type="button" data-slide="1" aria-label="Next in ${safe(title)}">${storeSymbol('next')}</button>
      </div>
    </div>
    <div class="os-track" tabindex="0" role="group" aria-label="${safe(title)} carousel">${items}</div>
  </section>`;
}
function feature(app,started) {
  const image=charts[app.industry]||'folio';
  return `<article class="os-feature">
    <img src="/assets/store/${image}.webp" alt="" fetchpriority="high">
    <div class="os-feature-content">
      <div class="os-byline">${appIcon(app.id)}<div><b>App of the day</b><span>${safe(category(app))}</span></div></div>
      <h4><button type="button" data-feature="${app.id}">${safe(app.name)}</button></h4>
      <p>${safe(headlines[app.id]||app.description)}</p>
      <div class="os-feature-actions">${trialButton(app,started)}
        <button type="button" data-preview="${app.id}">View app</button>${trialPill}
      </div>
    </div>
  </article>`;
}
export function storefront(industry,list,trials) {
  const all=industry==='All apps';
  const top=all?leaders:list.slice(0,6);
  const picks=all?Object.values(byIndustry).flatMap(group=>group.slice(6,8)):list.slice(6,14);
  const essentials=picks.length>=3?picks:list.slice(-3);
  const render=(items,chart=false,editorial=false)=>items.map((app,i)=>
    listing(app,trials.has(app.id),chart?i+1:0,editorial)).join('');
  return feature(top[0],trials.has(top[0].id))
    +shelf('Top Apps',render(top,true),'os-chart')
    +shelf('Essentials',render(essentials,false,true),'os-picks')
    +categoryRows(industry,list).map(([title,items])=>shelf(title,render(items),'os-category')).join('');
}

// Each chart column contains three ranks. Advance by the visible column count,
// including on touch-sized containers embedded in a larger workspace.
function updateControls(track) {
  const end=track.scrollWidth-track.clientWidth;
  const arrows=track.previousElementSibling.querySelector('.os-arrows');
  arrows.hidden=end<2;
  arrows.firstElementChild.disabled=track.scrollLeft<2;
  arrows.lastElementChild.disabled=track.scrollLeft>=end-2;
}
export function monitorShelves(host,observer) {
  host.querySelectorAll('.os-track').forEach(track=>{
    track.addEventListener('scroll',()=>updateControls(track),{passive:true});
    observer.observe(track);
  });
}
export const shelfObserver=()=>new ResizeObserver(entries=>entries.forEach(({target})=>updateControls(target)));
export function slide(track,direction) {
  const gap=parseFloat(getComputedStyle(track).columnGap)||0;
  const width=track.firstElementChild.getBoundingClientRect().width+gap;
  const count=Math.max(1,Math.floor((track.clientWidth+gap+1)/width));
  track.scrollBy({left:direction*count*width});
}
