import { appIcon, storeSymbol } from './store-art.js';
import { subtitle } from './store-subtitles.js';
import { category, chartPosition, listing, monitorShelves, shelfObserver, slide, storefront, trialButton, trialPill } from './store-shelves.js';
import { enlarge, fitScreens, screenObserver, screenshots } from './store-screens.js';
import { canonicalWorkflowId } from './workflow-consolidation.js';
import { apps } from './catalog.js';
import { connectors, connectorView, connectorDetails } from './connectors.js';
import { rolePlaybooks } from './workflow-playbooks.js';
import { workflowSamples } from './workflow-samples.js';
import { appliedCriteria, escapeText as safe, readParameters, resultMarkup, runForm, saveCalendar, saveMemo, saveRunAudit, saveRunCsv } from './workflow-result.js';

const industries = ['All apps','Real estate','Logistics','Construction','Auto dealerships','Cross-industry','Manufacturing',
  'Architecture firms','Energy','Facilities management','Golf courses','Wealth management','Hospitality','Legal services'];
const menus = ['App Store','Role playbooks','Saved workflows','Runs'];

const routes = {
  billing:'/demos/freight.html#loads',commissions:'/demos/freight.html#commissions',
  load:'/demos/freight.html#loads','rate-confirmation':'/demos/freight.html#rate-confirmation',
  'carrier-audit':'/demos/freight.html#invoice-audit','vendor-payments':'/demos/freight.html#payment-inbox',
  're-deal-screen-underwrite-ic':'/demos/real-estate.html#pipeline','re-diligence':'/demos/real-estate.html#diligence',
  're-sale-comps':'/demos/real-estate.html#sale-comps','re-rent-comps':'/demos/real-estate.html#lease-comps',
  're-compliance-calendar':'/demos/real-estate.html#calendar','cn-wip-close':'/demos/construction/index.html#wip',
  'ad-aged-inventory':'/demos/dealership.html#inventory'
};
const industryDemo = {
  'Real estate':'/demos/real-estate.html',Logistics:'/demos/freight.html',Construction:'/demos/construction/index.html',
  'Auto dealerships':'/demos/dealership.html'
};
export function createStore({ workspaceSamples = {}, logisticsWorkspace = false } = {}) {
  const root = document.createElement('section');
  root.id = 'store-root';
  root.innerHTML = `<div class="os-shell os-workspace"><div class="os-main"></div></div>
    <dialog class="os-sheet" aria-labelledby="os-title"></dialog>
    <dialog class="os-viewer" aria-labelledby="os-shot-title"></dialog>
    <div class="os-toast" role="status"></div>`;
  const main = root.querySelector('.os-main');
  const sheet = root.querySelector('.os-sheet');
  const viewer = root.querySelector('.os-viewer');
  const toast = root.querySelector('.os-toast');
  const connected = new Set();
  const saved = new Set();
  const trials = new Set();
  const runs = [];
  const shelves=shelfObserver(), shots=shelfObserver();
  const thumbnails=screenObserver(), enlarged=screenObserver();
  let industry='Logistics', team='', view='App Store', query='', showAll=false, listView=false, connectorQuery='';
  let lastResult, activeApp, toastTimer;
  let playbookIndustry='Real estate';
  const findApp = id=>apps.find(app=>app.id===canonicalWorkflowId(id));
  const sampleFor=id=>workspaceSamples[id]||workflowSamples[id];
  const card=app=>listing(app,trials.has(app.id));

  function matchingApps() {
    const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return apps.filter(app=>{
      if(industry!=='All apps'&&app.industry!==industry) return false;
      if(team&&!(app.teams||[app.team]).includes(team)) return false;
      if(!terms.length) return true;
      const text=[app.name,app.industry,...(app.teams||[app.team]),subtitle(app),app.description,app.systems,app.trigger,app.output,
        ...app.steps,...(sampleFor(app.id)?.fields||[]).map(f=>f.label),...(app.keywords||[])].join(' ').toLowerCase();
      return terms.every(term=>text.includes(term));
    });
  }

  function filterResults() {
    shelves.disconnect();
    const matches=matchingApps();
    const results=main.querySelector('.os-results');
    const filtering=Boolean(query.trim()||team);
    const count=`${matches.length} ${matches.length===1?'app':'apps'}`;
    main.querySelector('.os-count').textContent=count;
    const grid=main.querySelector('[data-grid]');
    const asList=showAll||filtering;
    const label=asList?(listView?'Show grid':'Show list'):'Browse all matching apps';
    grid.title=label;
    grid.setAttribute('aria-label',label);
    grid.innerHTML=storeSymbol(asList&&!listView?'list':'App Store');
    if(!filtering && !showAll) {
      results.innerHTML=storefront(industry,matches,trials);
      monitorShelves(results,shelves);
      return;
    }
    results.innerHTML=matches.length?`
      <div class="os-shelf-title"><h4>${filtering?'Results':industry} <small>${count}</small></h4>
        <button type="button" class="os-link" data-clear>${filtering?'Clear filters':'Back to featured'}</button></div>
      <div class="os-cards${listView?' os-rows':''}">${matches.map(card).join('')}</div>`
      :`<div class="os-blank">${storeSymbol('search')}<h4>No matching apps</h4>
        <p>Try another search or change your filters.</p><button type="button" class="os-primary" data-clear>Clear filters</button></div>`;
  }

  function nav() {
    return `<nav class="os-store-nav" aria-label="App Store views">
      ${menus.filter(label=>label!==view).map(label=>`<button type="button" data-view="${label}" aria-label="${label}" title="${label}">${storeSymbol(label)}<span>${label==='Saved workflows'?'Saved':label}</span></button>`).join('')}
    </nav>`;
  }
  function browse() {
    const teams=[...new Set(apps.filter(a=>a.team&&(industry==='All apps'||a.industry===industry)).flatMap(a=>a.teams||[a.team]))].sort();
    const options=list=>list.map(label=>`<option${label===industry?' selected':''}>${label}</option>`).join('');
    const extraIndustry=industries.indexOf(industry)>4;
    const shortcut=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
    main.innerHTML=`
      <div class="os-store-top">
        <h3>App Store</h3>
        <label class="os-app-search">${storeSymbol('search')}<input type="search" aria-label="Search apps" placeholder="Search apps" aria-keyshortcuts="Control+K Meta+K" autocomplete="off"><kbd>${shortcut}</kbd></label>
        ${nav()}
      </div>
      <div class="os-store-filters">
        <div class="os-industries" role="group" aria-label="Filter by industry">
          ${industries.slice(0,5).map(label=>`<button type="button" data-sector="${label}" aria-pressed="${label===industry}">${label}</button>`).join('')}
          <label class="os-select os-more${extraIndustry?' os-selected':''}">
            <select aria-label="More industries" data-industry><option disabled value=""${extraIndustry?'':' selected'}>More</option>${options(industries.slice(5))}</select>${storeSymbol('more')}
          </label>
        </div>
        <label class="os-select os-mobile-industry"><select aria-label="Industry" data-industry>${options(industries)}</select>${storeSymbol('more')}</label>
        ${teams.length?`<label class="os-select os-team-select">${storeSymbol('teams')}<select aria-label="Filter by team" data-team>
          <option value="">All teams</option>${teams.map(label=>`<option${team===label?' selected':''}>${safe(label)}</option>`).join('')}
        </select>${storeSymbol('more')}</label>`:''}
        <button class="os-grid-toggle" type="button" data-grid></button>
      </div>
      <div class="os-count" role="status"></div><div class="os-results"></div>`;
    const input=main.querySelector('input');
    input.value=query;
    input.addEventListener('input',()=>{
      query=input.value;
      filterResults();
    });
    main.querySelector('[data-team]')?.addEventListener('change',event=>{
      team=event.target.value;
      filterResults();
    });
    main.querySelectorAll('[data-industry]').forEach(select=>select.addEventListener('change',()=>{
      const field=select.closest('.os-more')?'.os-more':'.os-mobile-industry';
      selectIndustry(select.value);
      main.querySelector(field+' select')?.focus({preventScroll:true});
    }));
    filterResults();
  }

  function playbooks() {
    const relevant=apps.filter(a=>a.industry===playbookIndustry&&a.team);
    const teams=[...new Set(relevant.flatMap(app=>app.teams||[app.team]))];
    main.innerHTML=nav()+`<h3>Role playbooks</h3><p>See the work each role owns and the workflows that support it.</p>
      <div class="os-filters" role="group" aria-label="Playbook industry">
      ${Object.keys(rolePlaybooks).map(label=>`<button type="button" data-playbook="${label}" aria-pressed="${label===playbookIndustry}">${label}</button>`).join('')}</div>
      <div class="os-playbooks">${rolePlaybooks[playbookIndustry].map(([role,work])=>`<section><h4>${safe(role)}</h4><p>${safe(work)}</p></section>`).join('')}</div>
      <h4>Workflow index by team</h4>
      ${teams.map(name=>`<details class="os-index"><summary>${safe(name)} <small>${relevant.filter(a=>(a.teams||[a.team]).includes(name)).length} workflows</small></summary>
        <ul>${relevant.filter(a=>(a.teams||[a.team]).includes(name)).map(a=>`<li><button type="button" data-preview="${a.id}">${safe(a.name)}</button></li>`).join('')}</ul></details>`).join('')}
      `;
  }
  function render() {
    closeDetail();
    shelves.disconnect();
    if(view==='Connectors') {
      main.innerHTML=nav()+'<h3>Connectors</h3><p>Try setup with fictional accounts. No credentials are required.</p>'+
        '<div class="os-heading"><input type="search" aria-label="Search connectors" placeholder="Search connectors"></div><div class="os-connector-results"></div>';
      const input=main.querySelector('input');
      input.value=connectorQuery;
      const refresh=()=>{main.querySelector('.os-connector-results').innerHTML=connectorView(connectorQuery,connected);};
      input.addEventListener('input',()=>{connectorQuery=input.value;refresh();});
      refresh();
    } else if(view==='App Store') browse();
    else if(view==='Role playbooks') playbooks();
    else if(view==='Runs') {
      main.innerHTML=nav()+'<h3>Runs</h3>'+ (runs.length?runs.map((run,index)=>`<button class="os-list" data-result="${index}">
        ${appIcon(run.app.id)}<b>${safe(run.app.name)}</b><span>${safe(typeof run.output==='string'?run.output:run.output.summary)}</span>
        <small>Sample run · ${safe(run.time)}</small></button>`).join(''):'<div class="os-blank">'+storeSymbol('Runs')+'<h4>No runs yet</h4><p>Run an interactive sample to see its results here.</p><button type="button" class="os-primary" data-view="App Store">Explore apps</button></div>');
    } else {
      main.innerHTML=nav()+'<h3>Saved workflows</h3>'+ (saved.size?`<div class="os-cards">${[...saved].map(id=>card(findApp(id))).join('')}</div>`:
        '<div class="os-blank">'+storeSymbol('Saved workflows')+'<h4>No saved workflows yet</h4><p>Choose Save workflow on an app to keep it here.</p><button class="os-primary" data-view="App Store">Explore apps</button></div>');
    }
  }

  function preview(app, run) {
    if(!app) return;
    activeApp=app;
    lastResult=run;
    const sample=sampleFor(app.id);
    const route=routes[app.id]||industryDemo[app.industry];
    const linksToCurrent=route?.startsWith('/demos/freight.html#')&&logisticsWorkspace;
    const rank=chartPosition(app);
    const trial=trials.has(app.id);
    const info=[
      ['Industry',app.industry],
      ['Trigger',app.trigger||'When a record is ready for review'],
      ['Systems used',Array.isArray(app.systems)?app.systems.join(', '):app.systems],
      ['Review',app.approval||'Reviewer confirms before acting on the result.']
    ];
    sheet.innerHTML=`<div class="os-sheet-top">
      <span>BrainOS App Store</span>
      <button type="button" data-dismiss aria-label="Close app details" autofocus>${storeSymbol('close')}</button></div>
      <div class="os-sheet-body">
        <div class="os-app-header">${appIcon(app.id)}<div class="os-workflow-heading">
          <h3 id="os-title">${safe(app.name)}</h3><p>${safe(subtitle(app))}</p>
          <div class="os-actions">
            ${trialButton(app,trial)}
            <button type="button" data-sample>${storeSymbol('play')}${!sample?'View sample':sample.book?'Generate sample':'Try sample'}</button>
            ${trialPill}
          </div>
        </div>
        <button type="button" class="os-save" data-toggle="${app.id}" aria-pressed="${saved.has(app.id)}"
          aria-label="${saved.has(app.id)?'Remove from saved workflows':'Save workflow'}" title="${saved.has(app.id)?'Remove from saved workflows':'Save workflow'}">${storeSymbol('Saved workflows')}</button></div>
        <p class="os-trial-status" role="status">${trial?'Demo trial started. No signup or payment required.':''}</p>
        <dl class="os-facts">
          ${rank?`<div><dt>Top Apps</dt><dd>${storeSymbol('chart')} #${rank}</dd><small>${safe(app.industry)}</small></div>`:''}
          <div><dt>Ratings</dt><dd>${storeSymbol('star')} No reviews yet</dd></div>
          <div><dt>Category</dt><dd>${safe(category(app))}</dd></div>
          <div><dt>Developer</dt><dd>endurance</dd></div>
          <div><dt>Works with</dt><dd>BrainOS</dd></div>
        </dl>
        ${screenshots(app,sample)}
        ${sample?.book?'<p class="os-book-summary"></p>':''}
        <section class="os-text"><h4>Description</h4><p>${safe(app.description)}</p>
          <h4>What it produces</h4><p>${safe(app.output||app.steps.at(-1))}</p>
          ${sample?'':`<div class="os-example"><b>Illustrative example</b><p>${safe(app.example)}</p></div>`}
        </section>
        ${sample?`<section class="os-sample" tabindex="-1">
          <h4>${safe(sample.label||'Interactive sample')}</h4>
          ${sample.book?'':'<p>Apply your criteria to fictional records.</p>'}
          ${runForm(app,sample,run?.values)}
        </section>`:''}
        ${run && sample.book?`<section class="os-run-report" aria-label="Sample run result"><b>Sample generated from demo data</b>
        <p>${safe(run.output.summary)}</p><div class="os-actions"><button type="button" data-open-book>Open book</button>
        <button data-view="Runs">View run history</button></div></section>`:
      run?`<section class="os-run-report" aria-label="Sample run result"><b>Sample run</b>${resultMarkup(run.output)}${appliedCriteria(sample,run.values)}
        <div class="os-actions"><button data-download="audit">Download run and criteria</button>${typeof run.output!=='string'?'<button data-download="csv">Download result CSV</button>':''}
        ${run.output.calendar?.length?'<button data-download="calendar">Download calendar (.ics)</button>':''}
        <button data-view="Runs">View run history</button></div></section>`:''}
        <section class="os-text"><h4>Workflow steps</h4>
          <ol>${app.steps.map(step=>`<li>${safe(step)}</li>`).join('')}</ol>
          <h4>Information</h4><dl class="os-info">${info.map(([label,value])=>`<div><dt>${label}</dt><dd>${safe(value)}</dd></div>`).join('')}</dl>
        </section>
        <div class="os-actions">
          <button type="button" data-signup="${app.id}">Request early access</button>
          <button type="button" data-view="Connectors">Browse connectors</button>
          ${route?`<a class="os-action-link" href="${linksToCurrent?route.slice('/demos/freight.html'.length):route}">Open demo workspace</a>`:''}
        </div>
        <p class="os-note">Sample records only. Changes clear on reload.</p>
      </div>`;
    if(!sheet.open) sheet.showModal();
    sheet.scrollTop=0;
    shots.disconnect();
    monitorShelves(sheet,shots);
    fitScreens(sheet,app,thumbnails);
    if(run) {
      const report=sheet.querySelector('.os-run-report');
      report.tabIndex=-1;
      report.focus({preventScroll:true});
      report.scrollIntoView({block:'start'});
    }
  }

  function closeDetail() {
    if(viewer.open) viewer.close();
    if(sheet.open) sheet.close();
  }
  sheet.addEventListener('close',()=>{
    if(sheet.open) return;
    shots.disconnect();
    thumbnails.disconnect();
    sheet.replaceChildren();
    activeApp=undefined;
    if(view==='Saved workflows' && main.querySelectorAll('.os-listing').length!==saved.size) render();
  });
  viewer.addEventListener('close',()=>{
    if(viewer.open) return;
    enlarged.disconnect();
    viewer.replaceChildren();
  });
  for(const dialog of [sheet,viewer]) {
    dialog.addEventListener('click',event=>{
      if(event.target===dialog) {
        const bounds=dialog.getBoundingClientRect();
        if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom) dialog.close();
      }
    });
  }
  function startTrial(id) {
    const app=findApp(id);
    trials.add(id);
    root.querySelectorAll(`[data-trial="${id}"]`).forEach(button=>{
      button.textContent='Trial started';
      button.disabled=true;
      button.setAttribute('aria-label','Trial started for '+app.name);
    });
    if(sheet.open) sheet.querySelector('.os-trial-status').textContent='Demo trial started. No signup or payment required.';
    else {
      toast.textContent=app.name+' · Demo trial started. No signup or payment required.';
      clearTimeout(toastTimer);
      toastTimer=setTimeout(()=>{toast.textContent='';},4500);
    }
  }

  function zoom(index) {
    enlarge(viewer,activeApp,sampleFor(activeApp.id),index,enlarged);
  }
  root.addEventListener('keydown',event=>{
    const {target,key}=event;
    const direction=key==='ArrowRight'?1:key==='ArrowLeft'?-1:0;
    if(direction && viewer.open) {
      event.preventDefault();
      zoom(Number(viewer.dataset.index)+direction);
    } else if(target.matches('.os-app-search input')) {
      if(key==='Escape'&&target.value) {
        event.preventDefault();
        target.value=query='';
        filterResults();
      } else if(key==='ArrowDown'||key==='Enter') {
        event.preventDefault();
        main.querySelector('.os-results [data-feature],.os-results [data-preview]')?.focus();
      }
    } else if(direction && target.matches('[data-sector]')) {
      const filters=[...main.querySelectorAll('[data-sector],.os-more select')];
      event.preventDefault();
      filters[(filters.indexOf(target)+direction+filters.length)%filters.length].focus();
    } else if(direction && target.closest('.os-track')) {
      event.preventDefault();
      const track=target.closest('.os-track');
      const tile=target.closest('.os-listing,.os-tile');
      const sibling=tile&&track.children[[...track.children].indexOf(tile)+direction*(track.closest('.os-chart')?3:1)];
      if(sibling) sibling.querySelector('button').focus();
      else slide(track,direction);
    }
  });
  window.addEventListener('keydown',event=>{
    if(!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='k'||!root.getClientRects().length) return;
    if(document.querySelector('dialog[open]:not(.demo-market,#catalog)')) {
      if(sheet.open) {event.preventDefault();event.stopPropagation();}
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if(view!=='App Store') {view='App Store';render();}
    const input=main.querySelector('.os-app-search input');
    input.focus();
    input.select();
  },true);

  function selectIndustry(label) {
    view='App Store';
    industry=label;
    if(rolePlaybooks[label]) playbookIndustry=label;
    team='';
    query='';
    showAll=listView=false;
    render();
  }

  function recordRun(app,output,values) {
    const created=new Date();
    const run={app,output,values,createdAt:created.toISOString(),time:created.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
    runs.unshift(run);
    preview(app,run);
  }

  root.addEventListener('submit',event=>{
    const app=findApp(event.target.dataset.runForm);
    const sample=app&&sampleFor(app.id);
    if(!sample) return;
    event.preventDefault();
    const settings=readParameters(event.target,sample);
    const warning=sample.validate?.(settings)
      || (settings.minPrice>settings.maxPrice?'The maximum price must be at least the minimum price.':'');
    if(warning) {
      event.target.querySelector('.os-run-error').textContent=warning;
      return;
    }
    if(sample.book) {
      const form=event.target;
      const submit=form.querySelector('[type="submit"]');
      if(submit.disabled) return;
      submit.disabled=true;
      sample.run().then(output=>{
        if(output && form.isConnected) recordRun(app,output,settings);
      }).catch(()=>{form.querySelector('.os-run-error').textContent='The book could not load. Please try again.';})
        .finally(()=>{submit.disabled=false;});
    } else recordRun(app,sample.run(settings),settings);
  });

  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) {
      if(event.target.closest('.os-action-link')) closeDetail();
      return;
    }
    const action=button.dataset;
    if('dismiss' in action) {
      button.closest('dialog').close();
      return;
    } else if('sample' in action) {
      const form=sheet.querySelector('.os-run-form');
      if(!form) zoom(2);
      else if(sampleFor(activeApp.id).book) form.requestSubmit();
      else {
        sheet.querySelector('.os-sample').scrollIntoView({block:'start'});
        form.querySelector('input,select,button')?.focus({preventScroll:true});
      }
      return;
    } else if(action.slide) {
      slide(button.closest('.os-shelf').querySelector('.os-track'),Number(action.slide));
      return;
    } else if(action.bookPage) {
      sampleFor(activeApp.id).open(Number(action.bookPage));
      return;
    } else if('zoom' in action) {
      zoom(Number(action.zoom));
      return;
    } else if('grid' in action) {
      if(showAll||team||query.trim()) listView=!listView;
      else {showAll=true;listView=false;}
      filterResults();
      return;
    } else if(action.connector) {
      const connector=connectors.find(item=>item.id===action.connector);
      main.innerHTML=connectorDetails(connector,connected.has(connector.id));
      main.querySelector('h3').focus();
    } else if(action.connect||action.disconnect) {
      if(action.connect) connected.add(action.connect);
      else connected.delete(action.disconnect);
      connectorQuery='';
      render();
      const id=action.connect||action.disconnect;
      main.querySelector('[data-connector="'+id+'"]')?.focus();
    } else if(action.view) {
      view=action.view;
      render();
    } else if(action.playbook) {
      playbookIndustry=action.playbook;
      playbooks();
      main.querySelector('[data-playbook][aria-pressed="true"]')?.focus();
    } else if(action.sector||'clear' in action) {
      selectIndustry(action.sector||industry);
      const active=main.querySelector('[data-sector][aria-pressed="true"],.os-selected select');
      (active?.getClientRects().length?active:main.querySelector('.os-mobile-industry select')).focus({preventScroll:true});
    } else if(action.preview||action.feature) {
      preview(findApp(action.preview||action.feature));
      return;
    } else if(action.result!==undefined) {
      const run=runs[Number(action.result)];
      if(run) preview(run.app,run);
      return;
    } else if(action.defaults) {
      preview(findApp(action.defaults));
      sheet.querySelector('.os-sample').scrollIntoView({block:'start'});
      sheet.querySelector('[data-defaults]').focus({preventScroll:true});
      return;
    } else if('openBook' in action && lastResult) {
      sampleFor(lastResult.app.id).open();
      return;
    } else if(action.memoDownload&&lastResult) {
      saveMemo(lastResult.output,action.memoDownload);
      return;
    } else if(action.download&&lastResult) {
      if(action.download==='csv') saveRunCsv(lastResult.app,lastResult.output);
      else if(action.download==='audit') saveRunAudit(lastResult,sampleFor(lastResult.app.id));
      else if(action.download==='calendar') saveCalendar(lastResult.output);
      return;
    } else if(action.trial) {
      startTrial(action.trial);
      return;
    } else if(action.toggle) {
      if(saved.has(action.toggle)) saved.delete(action.toggle);
      else saved.add(action.toggle);
      button.title=saved.has(action.toggle)?'Remove from saved workflows':'Save workflow';
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-pressed',String(saved.has(action.toggle)));
      return;
    } else return;
    // Dialogs scroll inside the store. Full workspaces scroll under a fixed header.
    if(root.closest('.demo-market')) root.scrollTop=0;
    else if(root.closest('#catalog')) root.parentElement.scrollTop=0;
    else if(main.getBoundingClientRect().top<64) root.scrollIntoView({block:'start'});
  });
  return {
    root,
    openWorkflow(id) {
      const app=findApp(id);
      selectIndustry(app?.industry||'All apps');
      if(app) preview(app);
    },
    open(route,sector) {
      root.scrollTop=0;
      if(sector&&industries.includes(sector)&&route!=='connections') selectIndustry(sector);
      else {
        view=route==='connections'?'Connectors':'App Store';
        render();
      }
    },
    closeDetail,
    reset() {
      closeDetail();
      saved.clear();
      trials.clear();
      connected.clear();
      runs.length=0;
      lastResult=undefined;
      connectorQuery='';
      industry='Logistics';
      team='';
      query='';
      showAll=listView=false;
    }
  };
}
