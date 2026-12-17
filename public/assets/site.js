import { hydrateIcons } from './icons.js';

export const demos = {
  construction: {name:'Canyon Ridge Construction', topic:'Construction', url:'/demos/construction/index.html'},
  realEstate: {name:'Blackwater Partners', topic:'Real estate', url:'/demos/real-estate.html'},
  dealer: {name:'Suncrest Motor Group', topic:'Dealerships', url:'/demos/dealership.html'},
  freight: {name:'Logistics Brokerage Brain OS', topic:'Freight brokerage', url:'/demos/freight.html'}
};
const modal = document.querySelector('#modal');
const content = document.querySelector('#modal-content');
let opener;

function showModal(markup, trigger, wide = false) {
  if (!modal.open) opener = trigger;
  modal.classList.toggle('demo-dialog', wide);
  content.innerHTML = markup;
  hydrateIcons(content);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}

function showDemo(key, trigger, page) {
  const demo = demos[key];
  const url = demo.url + (page ? '#' + page : '');
  showModal(`<div class="demo-head">
    <h2 id="modal-title">${demo.name}</h2>
    <a href="/book" data-workflow="${demo.topic}">Book a live demo</a>
    <a href="${url}" target="_blank" rel="noopener">Full screen</a>
  </div><iframe class="demo-frame" src="${url}" title="${demo.name} interactive demo" sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe>`, trigger, true);
}

hydrateIcons();

document.addEventListener('click', event => {
  const control = event.target.closest('[data-signup], [data-demo], [data-close]');
  if (!control) return;
  const action = control.dataset;
  // Standalone demo documents use the same contact page as the site.
  if ('signup' in action && !document.querySelector('#contact-dialog')) {
    const to = new URL('/book', location.origin);
    if (action.signup) to.searchParams.set('workflow',action.signup);
    window.open(to, '_blank', 'noopener');
  }
  if (action.demo) showDemo(action.demo, control, action.page);
  if ('close' in action) {
    modal.close();
    if ('scrollDemos' in action) window.location.hash = 'demos';
  }
});

modal.addEventListener('close', () => {
  content.replaceChildren();
  if (opener?.isConnected) opener.focus({preventScroll:true});
});
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});
