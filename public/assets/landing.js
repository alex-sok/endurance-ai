import './site.js';

const mast = document.querySelector('.masthead');
const menu = () => mast.querySelector('.nav-dropdown[open]');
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

const catalog = document.querySelector('#catalog');
const viewport = catalog.querySelector('.catalog-view');
let store;
async function openCatalog(trigger) {
  if (!store) {
    const {createStore} = await import('./store.js');
    if (!store) {
      store = createStore();
      viewport.append(store.root);
    }
  }
  catalog.showModal();
  if (trigger.dataset.app) store.openWorkflow(trigger.dataset.app, trigger.hasAttribute('data-edit-sample'));
  else store.open('app-store', trigger.dataset.catalog || 'All apps');
  viewport.scrollTop = 0;
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-catalog],[data-app]');
  if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openCatalog(trigger).catch(() => {
    // The portable site and the standalone demo use native document navigation.
    const fallback = document.createElement('a');
    fallback.href = '/demos/freight.html#app-store?industry=' + encodeURIComponent(trigger.dataset.catalog || 'All apps');
    fallback.click();
  });
});
catalog.addEventListener('close',()=>store?.closeDetail());
catalog.addEventListener('click', event => {
  if (event.target === catalog || event.target.closest('.catalog-bar [data-dismiss]')) catalog.close();
});

// A click before this module loads follows the workflow link's fragment.
// Honor it once after the catalog listener is attached, including on slow links.
const pendingWorkflow = document.querySelector('main #try-workflow[data-app]:target');
if (pendingWorkflow) {
  history.replaceState(history.state, '', location.pathname + location.search);
  pendingWorkflow.click();
}

// Each selector operates on its own set of panels.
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
  if (area.matches('.rate-table')) {
    const selectLinkedRate = () => {
      const index = triggers.findIndex(button => button.closest('tr')?.id === location.hash.slice(1));
      if (index < 0) return;
      choose(index);
      area.scrollIntoView({block:'start',behavior:'instant'});
    };
    window.addEventListener('hashchange', selectLinkedRate);
    selectLinkedRate();
  }
}
function openLinkedIndustry(){
  const target=document.getElementById(location.hash.slice(1));
  if (!target?.matches('.start-desk')) return;
  document.querySelector('[aria-controls="'+target.id+'"]')?.click();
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
