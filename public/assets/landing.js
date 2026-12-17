import './site.js';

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

// Named details close the previous example before opening the next one.
// Keep the selected summary in view if that collapse pulls it under the nav.
document.querySelector('.sectors-list')?.addEventListener('click', event => {
  const summary = event.target.closest('summary');
  if (!summary) return;
  const example = summary.parentElement;
  requestAnimationFrame(() => {
    if (!example.open) return;
    const {top, bottom} = summary.getBoundingClientRect();
    if (top < mast.getBoundingClientRect().bottom) {
      example.scrollIntoView({block:'start', behavior:'instant'});
    } else if (bottom > innerHeight - 120) {
      example.scrollIntoView({block:'start'});
    }
  });
});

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
