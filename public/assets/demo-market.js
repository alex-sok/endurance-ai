import './site.js';
import { createStore } from './store.js';

const store = createStore();
const panel = document.createElement('dialog');
panel.className = 'demo-market';
panel.setAttribute('aria-labelledby','demo-market-title');
panel.innerHTML = '<header><h2 id="demo-market-title">BrainOS <span>App Store</span></h2><button type="button" class="demo-market-close" aria-label="Close App Store">×</button></header>';
panel.append(store.root);
document.body.append(panel);
let opener;

document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-demo-store]');
  if(!trigger||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
  event.preventDefault();
  opener=trigger;
  store.open('app-store',trigger.dataset.demoStore);
  if (!panel.open) panel.showModal();
  if (window.innerWidth < 600) window.frameElement?.scrollIntoView({block:'center'});
});
panel.addEventListener('click',event=>{
  if(event.target===panel||event.target.closest('.demo-market-close')) panel.close();
  if(event.target.closest('a[href="#connections"]')) {
    event.preventDefault();
    store.open('connections');
  }
  if(event.target.closest('button[data-signup]')&&window.innerWidth<600) window.frameElement?.scrollIntoView({block:'center'});
});
panel.addEventListener('close',()=>{
  store.closeDetail();
  opener?.focus({preventScroll:true});
  if(location.hash.split('?')[0]==='#app-store') history.replaceState(null,'',location.pathname+location.search);
});

function browseAll() {
  opener=document.querySelector('[data-demo-store]');
  store.open('app-store','All apps');
  if(!panel.open) panel.showModal();
  if(window.innerWidth<600) window.frameElement?.scrollIntoView({block:'center'});
}
window.addEventListener('browse-workflows',browseAll);
function fromHash() {
  if(location.hash.split('?')[0]!=='#app-store') {
    if(panel.open) panel.close();
    return;
  }
  opener=document.querySelector('[data-demo-store]');
  const industry=new URLSearchParams(location.hash.split('?')[1]).get('industry');
  store.open('app-store',industry||opener?.dataset.demoStore);
  if(!panel.open) panel.showModal();
}
window.addEventListener('hashchange',fromHash);
fromHash();
