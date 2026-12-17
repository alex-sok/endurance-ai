import { investors } from './real-estate-model.js';
import { action, card, compact, downloadCsv, escapeHtml, link, money, pct, ratio, stats, table } from './real-estate-ui.js';

const periods = ['Q2 2025','Q3 2025','Q4 2025','Q1 2026','Q2 2026','Q3 2026'];
const bridgeHeaders = ['Period','Opening NAV','Contributions','Distributions','Net income & marks','Ending NAV','TVPI'];
// Whole-dollar movements tie to the register at the reporting cut-off.
function ledger(account) {
  let opening=0,paid=0,distributed=0;
  return periods.map((quarter,i)=>{
    const contribution=account.paid*[.32,.26,.15,.12,.08,.07][i];
    const payout=account.distributed*[0,.06,.14,.2,.27,.33][i];
    const earnings=(account.nav-account.paid+account.distributed)*[.04,.12,.22,.19,.23,.2][i];
    paid+=contribution;
    distributed+=payout;
    const nav=opening+contribution-payout+earnings;
    const row=[quarter,opening,contribution,payout,earnings,nav,((nav+distributed)/paid).toFixed(3)];
    opening=nav;
    return row;
  });
}
export function performance(row) {
  let paid=0,distributed=0;
  const records=ledger(row).map(([quarter,,contribution,payout,,nav])=>{
    paid+=contribution;
    distributed+=payout;
    const value=(distributed+nav)/paid;
    return [quarter,money(paid),money(distributed),ratio(distributed/paid),ratio(nav/paid),ratio(value),
      `<progress max="2" value="${value}" aria-label="${quarter} TVPI ${ratio(value)}" style="accent-color:var(--demo-accent);width:110px"></progress>`];
  });
  return card('Quarterly multiples',table(['Period','Paid in to date','Returned to date','DPI','RVPI','TVPI','TVPI / 2×'],records));
}
export function bridge(row) {
  const records=ledger(row);
  return card('Capital account activity · through September 30, 2026',
    table(bridgeHeaders,records.map(r=>[r[0],...r.slice(1,6).map(money),ratio(+r[6])]))+
    '<p class="bw-note">Ending NAV equals opening NAV plus contributions and net investment results less distributions. Net results include fees and unrealized valuation changes.</p>'+
    action('Download activity','ir-ledger',row.id||'fund'));
}
export function historicalCash(kind) {
  const index=kind==='call'?2:3;
  const rows=investors.map(row=>[link('investor/'+row.id,row.name),...ledger(row).map(r=>money(r[index])),money(kind==='call'?row.paid:row.distributed)]);
  return card(kind==='call'?'Funded contributions by quarter':'Distributions by quarter',
    table(['Account',...periods,'Life to date'],rows));
}
export function accountProfile(row,fund) {
  const ix=investors.indexOf(row);
  const [contact,category,obligation]=[
    ['Jordan Bell','Family office','Notify before any extension of the investment period.'],
    ['Emerson Reed','Endowment','Include a quarterly ESG exception summary.'],
    ['Devon Park','Public trust','Send the annual fair-value methodology and audit.'],
    ['Ellis Carr','Pension','Report quarterly look-through leverage and concentration.'],
    ['Ray Lee','Foundation','Include a schedule of fee offsets with each statement.'],
    ['Ari Brooks','General partner','Reconcile the co-investment ledger at each closing.']
  ][ix];
  return card('Relationship coverage',`<p>${category} · ${contact} · ${pct(row.commitment/fund.commitment*100)} of committed capital</p>
    <p><strong>Reporting instruction</strong> · ${obligation}</p><div class="bw-toolbar">${link('letter/'+row.id,'Draft account update',true)}${link('reports','Document vault')}${link('crm','Relationship directory')}</div>`);
}
export function concentration(f) {
  const top2=investors.toSorted((a,b)=>b.commitment-a.commitment).slice(0,2);
  return card('Concentration & deployment',
    stats([['Capital called',pct(f.paid/f.commitment*100)],['Unfunded',compact(f.commitment-f.paid)],['Top two commitments',pct((top2[0].commitment+top2[1].commitment)/f.commitment*100)],['Net gains to date',compact(f.nav+f.distributed-f.paid)]])+
    table(['Account','Commitment share','Funded','NAV share','Remaining'],investors.map(r=>[
      link('investor/'+r.id,r.name),pct(100*r.commitment/f.commitment),pct(100*r.paid/r.commitment),pct(100*r.nav/f.nav),money(r.commitment-r.paid)
    ])));
}
const tasks=[
  ['2026-12-14','IR','Confirm annual meeting attendance','Annual meeting agenda'],
  ['2026-12-18','Controller','Reconcile fees and operating distributions','Distribution review policy'],
  ['2027-01-15','Fund accounting','Tie NAV and movement schedule to the general ledger','Quarterly capital statements'],
  ['2027-02-12','IR','Circulate year-end narrative for partner approval','Investor letter'],
  ['2027-03-15','Tax','Stage K-1 packages and exception notices','Tax packages']
];
const reviewed = new Set();
export function reporting() {
  return card('Year-end reporting checklist',table(['Target','Owner','Review step','Package','Complete'],tasks.map(([date,owner,step,doc],i)=>[
    date,owner,step,doc,`<input type="checkbox" aria-label="${step}" data-ir-review="${i}" ${reviewed.has(i)?'checked':''}>`
  ]))+'<p class="bw-note">Completion is recorded in this sample session. No documents are sent.</p>')+
  card('Capital statements',table(['Recipient','Period','Ending NAV','Statement'],investors.map(r=>[link('investor/'+r.id,r.name),'Q3 2026',money(r.nav),action('Download activity','ir-ledger',r.id)])));
}
const letters = {
  'Quarterly account update':row=>`Dear ${row.name} team,

At September 30, 2026, your ending NAV was ${money(row.nav)}. Since inception you have contributed ${money(row.paid)} and received ${money(row.distributed)} in distributions. Your total value to paid-in capital was ${ratio((row.nav+row.distributed)/row.paid)}, including unrealized marks.

We will review valuation movements and operating performance at the annual meeting. Please let us know which positions you would like to discuss.`,
  'Unfunded commitment review':row=>`Dear ${row.name} team,

Our September 30 statement shows ${money(row.commitment-row.paid)} unfunded against a commitment of ${money(row.commitment)}. Please compare this balance with your records before year-end. No payment is requested.

We will share a separate notice for any future capital call.`,
  'Annual meeting agenda':row=>`Dear ${row.name} team,

Please confirm your attendees for our annual investor meeting. We will discuss leasing trends, upcoming debt maturities, prospective exits and the acquisition pipeline. We have reserved time to review your ${money(row.nav)} capital account individually.

Please send questions ahead of the meeting.`
};
export function letterTools() {
  return `<label>Template<select name="template">${Object.keys(letters).map(label=>`<option>${label}</option>`).join('')}</select></label>`+action('Fill from account','ir-populate','yes');
}
export function defaultLetter(row) {
  return escapeHtml(letters['Quarterly account update'](row));
}
export function initLedger(fund) {
  document.addEventListener('click',event=>{
    const el=event.target.closest('button');
    if(!el) return;
    if(el.dataset.reset) reviewed.clear();
    if(el.dataset.irLedger) {
      const row=el.dataset.irLedger==='fund'?fund:investors.find(r=>r.id===el.dataset.irLedger);
      if(row) downloadCsv(el.dataset.irLedger+'-capital-activity.csv',bridgeHeaders,ledger(row).map(r=>[r[0],...r.slice(1,6).map(Math.round),r[6]]));
    }
    if(el.dataset.irPopulate) fillLetter(el.form);
  });
  document.addEventListener('change',event=>{
    if(event.target.hasAttribute('data-ir-review')) {
      const i=Number(event.target.dataset.irReview);
      if (event.target.checked) reviewed.add(i); else reviewed.delete(i);
    }
    if(event.target.form?.dataset.form==='letter' && ['investor','template'].includes(event.target.name)) fillLetter(event.target.form);
  });
}
function fillLetter(form) {
  const fields=form.elements;
  const recipient=investors.find(row=>row.id===fields.investor.value);
  fields.subject.value=fields.template.value;
  fields.body.value=letters[fields.template.value](recipient);
}
