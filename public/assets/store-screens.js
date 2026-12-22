import { examples, neighborhood } from './property-aerials.js';
import { appIcon, storeSymbol } from './store-art.js';
import { shelf, category } from './store-shelves.js';
import { escapeText as safe } from './workflow-result.js';

function screenPlan(app,sample) {
  if(sample?.book) return app.id==='re-ppm-builder'
    ? [['Solara',0],['Notices and legends',1],['Executive summary',3],['Property aerial',7],['Market overview',8],
       ['Sources and uses',9],['Projected returns',10],['Rent roll',12],['Exit proceeds',29]]
    : [['Cover',0],['Opinion of value',3],['Rent roll and WALT',6],['Selected sales',10],['All sales',11],['Pricing and cap rate',13],...examples.map(([title],i)=>[title, {aerial:i}])];
  const fields=sample?.fields.slice(0,3);
  const systems=Array.isArray(app.systems)?app.systems.join(', '):app.systems;
  const row=(label,text)=>`<div class="os-screen-row"><small>${safe(label)}</small><span>${safe(text)}</span></div>`;
  const sequence=app.steps.map((step,i)=>`<li><b>${i+1}</b><span>${safe(step)}</span></li>`).join('');
  return [
    ['Workflow',`<ol class="${app.steps.join('').length>250?'os-dense':''}">${sequence}</ol>`],
    fields?.length
      ? ['Decision criteria',fields.map(field=>row(field.label,field.value)).join('')]
      : ['Source records',row('Start when',app.trigger||'A record is ready to review')+row('Connected data',systems)],
    ['Sample output',`<p>${safe(app.example)}</p>${row('Deliverable',app.output||app.steps.at(-1))}`]
  ];
}

// Use the very same generated page markup and print styles as the full viewers.
// These inert frames don't launch a run, record history or submit a form.
async function mountPages(host,app) {
  const portrait=app.id==='re-ppm-builder';
  const book=await (portrait?import('./ppm-book.js'):import('./bov-book.js'));
  const generated=await book.generateBook();
  const {pages}=generated;
  if(!host.isConnected || host.querySelector('[data-toggle]')?.dataset.toggle!==app.id) return;
  const summary=host.querySelector('.os-book-summary');
  if(summary) summary.textContent=generated.summary;
  host.querySelectorAll('[data-page-index]').forEach(node=>{
    const {title,html}=pages[Number(node.dataset.pageIndex)];
    // The viewer normally adds this class on navigation. In a standalone
    // thumbnail its only sheet is always current, including in enlarged views.
    const currentPage=html.replace('class="sheet ', 'class="sheet current ');
    const preview=document.createElement('iframe');
    preview.title=title;
    preview.tabIndex=-1;
    // Keep scripts disabled. The page needs its own origin for the site's
    // same-origin stylesheet and cover image policy.
    preview.setAttribute('sandbox','allow-same-origin');
    preview.srcdoc=`<!doctype html><html lang="en"><head><link rel="stylesheet" href="/assets/bov.css">
      ${portrait?'<link rel="stylesheet" href="/assets/ppm.css">':''}
      <style>body{overflow:hidden;display:block;margin:0}</style></head><body>${currentPage}</body></html>`;
    node.replaceChildren(preview);
  });
}

function frame(app,[title,content]) {
  if(typeof content==='object') {
    const graphic=neighborhood(...examples[content.aerial]);
    return `<div class="os-screen" style="--ratio:1056/816"><div class="os-canvas os-aerial" style="width:1056px;height:816px">
      <span>Blackwater Partners · Illustrative portfolio</span><h4>${safe(title)}</h4>
      <img alt="${safe(title)} aerial" src="data:image/svg+xml,${encodeURIComponent(graphic)}">
      <p>Fictional property study · Separate from the comparable sales analysis</p></div></div>`;
  }
  const book=typeof content==='number';
  const [w,h]=book?(app.id==='re-ppm-builder'?[816,1056]:[1056,816]):[500,370];
  return `<div class="os-screen" style="--ratio:${w}/${h}">
    <div class="os-canvas" style="width:${w}px;height:${h}px" inert ${book?`data-page-index="${content}"`:''}>
      ${book?safe(title):`<div class="os-window">
        <div class="os-window-top">${appIcon(app.id)}<b>${safe(app.name)}</b><span>brainOS</span></div>
        <div class="os-window-body"><small>${safe(category(app))}</small><strong>${safe(title)}</strong>${content}</div>
      </div>`}
    </div>
  </div>`;
}

export function screenshots(app,sample) {
  const tiles=screenPlan(app,sample).map((screen,index)=>`<div class="os-tile">
    ${frame(app,screen)}
    <button type="button" ${typeof screen[1]==='number'?`data-book-page="${screen[1]+1}" aria-label="Open page ${screen[1]+1}, ${safe(screen[0])}"`:`data-zoom="${index}" aria-label="Enlarge ${safe(screen[0])}"`}>
      <span>${safe(screen[0])}</span>${storeSymbol('expand')}
    </button></div>`).join('');
  return shelf('Preview',tiles,'os-screens'+(app.id==='re-ppm-builder'?' os-portrait':''));
}

export function screenObserver() {
  return new ResizeObserver(entries=>{
    for(const {target,contentRect} of entries) {
      const canvas=target.firstElementChild;
      canvas.style.transform=`scale(${contentRect.width/parseFloat(canvas.style.width)})`;
    }
  });
}

export function fitScreens(host,app,observer) {
  observer.disconnect();
  host.querySelectorAll('.os-screen').forEach(item=>observer.observe(item));
  if(host.querySelector('[data-page-index]')) mountPages(host,app).catch(()=>{
    host.querySelectorAll('[data-page-index]').forEach(item=>item.textContent='Open the sample to view this page.');
  });
}

export function enlarge(dialog,app,sample,index,observer) {
  const plan=screenPlan(app,sample);
  const previous=Number(dialog.dataset.index);
  index=(index+plan.length)%plan.length;
  const screen=plan[index];
  dialog.innerHTML=`<div class="os-viewer-bar">
    <strong id="os-shot-title">${safe(screen[0])}</strong>
    <button type="button" data-zoom="${index-1}" aria-label="Previous preview">${storeSymbol('back')}</button>
    <span>${index+1} / ${plan.length}</span>
    <button type="button" data-zoom="${index+1}" aria-label="Next preview">${storeSymbol('next')}</button>
    <button type="button" data-dismiss aria-label="Close preview" autofocus>${storeSymbol('close')}</button>
    </div>${frame(app,screen)}`;
  dialog.classList.toggle('os-portrait',app.id==='re-ppm-builder');
  dialog.dataset.index=index;
  if(!dialog.open) dialog.showModal();
  else {
    const direction=(index-previous+plan.length)%plan.length===1?1:-1;
    dialog.querySelector(`[data-zoom="${index+direction}"]`).focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  fitScreens(dialog,app,observer);
}
