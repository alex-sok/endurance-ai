import { hydrateIcons } from './icons.js';

export const demos = {
  construction: {name:'Canyon Ridge Construction', url:'/demos/construction/index.html'},
  realEstate: {name:'Blackwater Partners', url:'/demos/real-estate.html'},
  dealer: {name:'Suncrest Motor Group', url:'/demos/dealership.html'},
  freight: {name:'Logistics Brokerage BrainOS', url:'/demos/freight.html'}
};
const modal = document.querySelector('#modal');
const content = document.querySelector('#modal-content');
let opener;
let modalVersion = 0;

function showModal(markup, trigger, wide = false) {
  if (!modal.open) opener = trigger;
  modalVersion++;
  modal.classList.toggle('demo-dialog', wide);
  content.innerHTML = markup;
  hydrateIcons(content);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}

function showDemo(key, trigger, page) {
  const demo = demos[key];
  const url = demo.url + (page ? '#' + page : '');
  showModal('<div class="demo-head"><h2 id="modal-title">' + demo.name + '</h2><a href="' + url + '" target="_blank" rel="noopener">Open full screen</a></div><iframe class="demo-frame" src="' + url + '" title="' + demo.name + ' interactive demo" sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe>', trigger, true);
}

const calendarURL='https://calendar.notion.so/meet/alexsok/endurance-intro';
const bookingLink=`<a class="sales-calendar" href="${calendarURL}" target="_blank" rel="noopener noreferrer">
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/></svg>
  <span>Book a meeting with sales<small>See live availability in Notion Calendar</small></span></a>`;
function signUp(trigger) {
  const plan=trigger.dataset.plan||'Business';
  const enterprise=plan==='Enterprise';
  showModal(`<div class="modal-info sales-info">
    <div class="eyebrow">BRAIN OS / ${plan.toUpperCase()}</div>
    <h2 id="modal-title">${enterprise?'Request enterprise pricing':'Get early access'}</h2>
    <form class="signup-form">
      <label>Work email<input autofocus type="email" name="email" placeholder="you@company.com" required autocomplete="email" maxlength="254"></label>
      <label>Name (optional)<input name="name" autocomplete="name" maxlength="100"></label>
      <label>Company (optional)<input name="company" autocomplete="organization" maxlength="100"></label>
      <button class="button primary" type="submit">${enterprise?'Request pricing':'Sign up'}</button>
      <div class="status" role="status"></div>
      <small>We’ll use your email to follow up on your request. No payment required.</small>
    </form><div class="sales-divider">Prefer a walkthrough?</div>${bookingLink}</div>`,trigger);
  const form=content.querySelector('form');
  const version=modalVersion;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const submit=form.querySelector('button'),status=form.querySelector('.status');
    submit.disabled=true;status.textContent='Submitting…';
    try{
      const response=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),source:enterprise?'brain-os-enterprise':'brain-os-business'})});
      if(!response.ok)throw new Error();
      if(version!==modalVersion||!modal.open)return;
      showModal(`<div class="modal-info sales-info"><h2 id="modal-title">${enterprise?'Pricing request received.':'Thanks for signing up.'}</h2><p>Your ${enterprise?'enterprise pricing':'early-access'} request is saved. Explore a sample workspace while you wait.</p><a class="button" href="/demos" target="_top">Explore Brain OS</a><div class="sales-divider">Or meet the team</div>${bookingLink}</div>`);
      content.querySelector('a.button').addEventListener('click', () => {
        modal.close();
        document.querySelector('#catalog[open]')?.close();
      });
    }catch{
      status.textContent='We couldn’t save your request. Please check your details and try again.';
      submit.disabled=false;
    }
  });
}

hydrateIcons();

document.addEventListener('click', event => {
  const booking=event.target.closest('.sales-calendar');
  if(booking && !event.ctrlKey && !event.metaKey && !event.shiftKey && window.innerWidth>720){
    const popup=window.open('about:blank','_blank','popup,width=950,height=790');
    if(popup){
      popup.opener=null;
      popup.location.replace(calendarURL);
      event.preventDefault();
    }
    return;
  }
  const control = event.target.closest('[data-signup], [data-demo], [data-close]');
  if (!control) return;
  const action = control.dataset;
  if ('signup' in action) signUp(control);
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
