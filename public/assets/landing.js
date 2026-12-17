import './site.js';
import { apps } from './catalog.js';

const mast = document.querySelector('.masthead');
const menu = () => mast.querySelector('.nav-dropdown[open]');
function shadow() {
  mast.classList.toggle('raised', scrollY > 8);
}
shadow();
addEventListener('scroll', shadow, {passive:true});
addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !menu() || document.querySelector('dialog[open]')) return;
  const opened = menu();
  opened.open = false;
  opened.querySelector('summary').focus();
});
document.addEventListener('click', event => {
  const opened = menu();
  if (opened && (!opened.contains(event.target) || event.target.closest('a'))) opened.open = false;
});
document.addEventListener('focusin', event => {
  const opened = menu();
  if (opened && !opened.contains(event.target)) opened.open = false;
});

const film = document.querySelector('#film');
if (film) {
  const video = film.querySelector('video');
  document.querySelector('[data-film]').addEventListener('click', () => {
    film.showModal();
    film.classList.remove('at-dusk');
    video.currentTime = 0;
    video.play().catch(() => { /* Playback controls remain available. */ });
  });
  const replay = film.querySelector('.replay-film');
  video.addEventListener('ended', () => {
    const night = film.querySelector('.film-night');
    if (night.naturalWidth) film.classList.add('at-dusk');
  });
  replay.addEventListener('click', () => {
    film.classList.remove('at-dusk');
    video.focus();
    video.currentTime = 0;
    video.play().catch(() => {});
  });
  film.addEventListener('close', () => video.pause());
}

const catalog = document.querySelector('#catalog');
const viewport = catalog.querySelector('.catalog-view');
let store;
async function openCatalog(trigger) {
  if (!store) {
    const {createStore} = await import('./store.js');
    if (!store) {
      store = createStore({compactFilters:true});
      viewport.append(store.root);
    }
  }
  catalog.showModal();
  if (trigger.dataset.app) store.openWorkflow(trigger.dataset.app);
  else store.open('app-store', trigger.dataset.catalog || 'All apps');
  viewport.scrollTop = 0;
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-catalog],[data-app]');
  if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openCatalog(trigger).catch(() => {
    location.assign('/demos/freight.html#app-store?industry=' + encodeURIComponent(trigger.dataset.catalog || 'All apps'));
  });
});
for (const dialog of [film,catalog]) {
  dialog?.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('[data-dismiss]')) dialog.close();
  });
}

const examples = {
  billing: {
    title:'Hold the $200 fee.',
    answer:'The proof of delivery is signed. Get the unloading receipt before adding the fee to the invoice.',
    records:[['Delivery record','Load 608'],['Proof of delivery','Signed'],['Unloading receipt','Missing']]
  },
  'cn-wip-close': {
    title:'The gap is $12,000.',
    answer:'At 68% completion, the team has earned $102,000 on a $150,000 contract. Compare that with the $90,000 billed so far.',
    records:[['Progress report','68% complete'],['Earned revenue','$102,000'],['Billed to date','$90,000']]
  },
  commissions: {
    title:'The broker earned $1,150.',
    answer:'A 15% share of $8,000 in eligible margin comes to $1,200. A $50 deduction brings the payout to $1,150.',
    records:[['Eligible margin','$8,000'],['Broker agreement','15% share'],['Adjustment','−$50']]
  },
  'supplier-match': {
    title:'20 castings are unaccounted for.',
    answer:'The supplier billed for 500 castings, but the receiving team recorded 480. Verify the count before approving the invoice.',
    records:[['Supplier invoice','500 units'],['Receiving log','480 units'],['Difference','20 units']]
  }
};
const questions = document.querySelectorAll('[data-question]');
for (const button of questions) {
  button.addEventListener('click', () => {
    const id = button.dataset.question;
    if (button.getAttribute("aria-pressed") === "true") return;
    const example = examples[id];
    const app = apps.find(a => a.id === id);
    for (const item of questions) item.setAttribute('aria-pressed', item === button);
    const sample = document.querySelector('#sample');
    sample.querySelector('.sample-head strong').textContent = app.name;
    sample.dataset.workflow = id;
    sample.querySelector('h3').textContent = example.title;
    sample.querySelector('p').textContent = example.answer;
    sample.querySelectorAll('dl div').forEach((row, i) => {
      row.querySelector('dt').textContent = example.records[i][0];
      row.querySelector('dd').textContent = example.records[i][1];
    });
    const link = sample.querySelector('[data-app]');
    link.textContent = 'Open ' + app.name;
    link.dataset.app = id;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sample.animate([{opacity:.5, transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220});
    }
  });
}

document.querySelector('.load')?.addEventListener('click', () => {
  document.querySelector('[data-question=billing]').click();
});

// Each selector operates on its own set of panels. Links can open a
// particular industry directly, including closed details in the directory.
for (const area of document.querySelectorAll('[data-switcher]')) {
  const triggers = [...area.querySelectorAll('[data-switch]')];
  const panels = [...area.querySelectorAll('[data-panel]')];
  function choose(i, advance=false) {
    for (const [idx, button] of triggers.entries()) button.setAttribute('aria-pressed', String(i === idx));
    for (const [idx, panel] of panels.entries()) panel.hidden = idx !== i;
    if (advance) panels[i].querySelector('[data-advance]')?.focus({preventScroll:true});
  }
  triggers.forEach((button, i) => {
    button.addEventListener('click',()=>choose(i));
    button.addEventListener('keydown',e=>{
      const offset = ({ArrowRight:1,ArrowDown:1,ArrowUp:-1,ArrowLeft:-1})[e.key];
      if(!offset) return;
      e.preventDefault();
      const next=(i+offset+triggers.length)%triggers.length;
      choose(next);
      triggers[next].focus();
    });
  });
  panels.forEach((p,i) => p.querySelector('[data-advance]')?.addEventListener('click',()=>choose((i+1)%triggers.length,true)));
}
function openLinkedIndustry(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target || !target.matches('.sectors-list details, .start-desk'))return;
  if (target.matches('details')) target.open = true;
  else document.querySelector('[aria-controls="'+target.id+'"]')?.click();
  target.scrollIntoView({block:"start",behavior:"instant"});
}
openLinkedIndustry();
addEventListener('hashchange',openLinkedIndustry);

const index = document.querySelector('.guide-index');
if (index) {
  const chapters = [...index.querySelectorAll('a')].map(link=>[link,document.getElementById(link.hash.slice(1))]).filter(pair=>pair[1]);
  let current;
  let pending=false;
  const updateIndex = () => {
    pending=false;
    const active=chapters.filter(([,element])=>element.getBoundingClientRect().top <= Math.max(180,innerHeight*.26)).at(-1)?.[0];
    if (current===active) return;
    current?.removeAttribute('aria-current');
    current=active;
    current?.setAttribute('aria-current','location');
    const wrap=index.firstElementChild;
    if(current && wrap.scrollWidth>wrap.clientWidth)wrap.scrollLeft=current.offsetLeft-(wrap.clientWidth-current.offsetWidth)/2;
  };
  updateIndex();
  addEventListener('scroll',()=>{
    if (!pending) requestAnimationFrame(updateIndex);
    pending=true;
  },{passive:true});
}
