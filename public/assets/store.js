import { canonicalWorkflowId } from './workflow-consolidation.js';
import { apps, workflowSources } from './catalog.js';
import { icon } from './icons.js';
import { connectors, connectorView, connectorDetails } from './connectors.js';
import { rolePlaybooks } from './workflow-playbooks.js';
import { workflowSamples } from './workflow-samples.js';
import { appliedCriteria, escapeText as safe, readParameters, resultMarkup, runForm, saveCalendar, saveMemo, saveRunAudit, saveRunCsv } from './workflow-result.js';

const industries = ['All apps','Real estate','Logistics','Construction','Auto dealerships','Cross-industry','Manufacturing',
  'Architecture firms','Energy','Facilities management','Golf courses','Wealth management','Hospitality','Legal services'];
const menus = ['App Store','Role playbooks','Saved workflows','Runs'];
const pageSize = 9;

function symbol(app) {
  const matches = [
    [/prospect|onboard|relationship|recruit|contact|lead response/i,'users'],
    [/quote|pricing|bid limit|benchmark|forecast|scorecard/i,'bars'],
    [/rate activation|rate confirmation|evidence|documents|policy|compliance/i,'invoice'],
    [/exception|coverage|verification|audit|inspection/i,'check'],
    [/commission|pay plan|fee|covenant|margin|reconcil/i,'calc'], [/invoice|billing|contract|tender|proposal/i,'invoice'],
    [/audit|check|verification|review/i,'check'], [/load|dispatch|shipment/i,'truck'], [/dealer|vehicle|floorplan|warranty/i,'car'],
    [/calendar|schedule|deadline|detention/i,'calendar'], [/intake|collection|inbox/i,'inbox'], [/team|meeting|handoff|investor|payroll|staff/i,'users'],
    [/pricing|forecast|analysis|comps|variance|report|performance|pipeline/i,'bars'],
    [/lease|property|rent|asset|acquisition/i,'building'], [/budget|capital|payment|cost|funding/i,'calc']
  ];
  const sector={'Real estate':'building','Auto dealerships':'car',Construction:'crane',Logistics:'truck',
    Manufacturing:'factory','Architecture firms':'building',Energy:'plug','Facilities management':'building','Golf courses':'calendar'};
  return matches.find(([pattern])=>pattern.test(app.name))?.[1] || sector[app.industry] || 'invoice';
}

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
export function createStore({ workspaceSamples = {}, logisticsWorkspace = false, compactFilters = false } = {}) {
  const root = document.createElement('section');
  root.id = 'store-root';
  root.innerHTML = '<div class="os-shell os-workspace"><div class="os-main"></div></div>';
  const main = root.querySelector('.os-main');
  const connected = new Set();
  const saved = new Set();
  const runs = [];
  let industry='Logistics', team='', view='App Store', query='', page=0, connectorQuery='';
  let lastResult;
  let playbookIndustry='Real estate';
  const findApp = id=>apps.find(app=>app.id===canonicalWorkflowId(id));
  const sampleFor=id=>workspaceSamples[id]||workflowSamples[id];
  const runnable=app=>Boolean(sampleFor(app.id));

  function card(app) {
    const sample = sampleFor(app.id);
    return `<button type="button" class="os-card" data-preview="${app.id}">
      <span class="os-row">${icon(symbol(app))}<small>${saved.has(app.id)?'Saved':sample?.label||(sample?'Interactive sample':'Workflow preview')}</small></span>
      <strong>${safe(app.name)}</strong><span>${safe(app.description)}</span>
      <span class="os-row os-foot"><span>${safe(app.team||app.industry)}</span><b>View workflow ${icon('arrow')}</b></span>
    </button>`;
  }

  function matchingApps() {
    const terms=query.toLowerCase().trim().split(/\s+/);
    return apps.filter(app=>{
      if(industry!=='All apps'&&app.industry!==industry) return false;
      if(team&&!(app.teams||[app.team]).includes(team)) return false;
      const text=[app.name,app.industry,...(app.teams||[app.team]),app.description,app.systems,app.trigger,app.output,...app.steps,...(sampleFor(app.id)?.fields||[]).map(f=>f.label),
        ...(app.keywords||[])].join(' ').toLowerCase();
      return terms.every(term=>text.includes(term));
    });
  }
  function filterResults() {
    const matches=matchingApps();
    const start=page*pageSize, end=Math.min(matches.length,start+pageSize);
    main.querySelector('.os-results').innerHTML=matches.length?`
      <p class="os-count">${matches.length === 1 ? "1 workflow" : (start+1)+"–"+end+" of "+matches.length+" workflows"}</p><div class="os-cards">${matches.slice(start,end).map(card).join('')}</div>
      ${matches.length>pageSize?`<div class="os-row os-pages"><span>Page ${page+1} of ${Math.ceil(matches.length/pageSize)}</span>
      <div><button type="button" data-turn="-1" ${page===0?'disabled':''}>Previous</button>
      <button type="button" data-turn="1" ${end===matches.length?'disabled':''}>Next</button></div></div>`:''}`
      :'<p>No matching workflows. <button type="button" data-clear>Clear filters</button></p>';
  }
  function nav() {
    return `<nav class="os-filters os-store-nav" aria-label="App Store views">
      ${menus.map(label=>`<button type="button" data-view="${label}" aria-pressed="${view===label}">${label}</button>`).join('')}
    </nav>`;
  }

  function browse() {
    const teams=[...new Set(apps.filter(a=>a.team&&(industry==='All apps'||a.industry===industry)).flatMap(a=>a.teams||[a.team]))].sort();
    const selector = compactFilters ? `<label class="os-sector-select">Industry
      <select aria-label="Filter by industry" data-industry-filter>${industries.map(label=>
        '<option'+(label===industry?' selected':'')+'>'+safe(label)+'</option>'
      ).join('')}</select></label>` : '';
    main.innerHTML=nav()+`<div class="os-row os-heading"><div><h3>App Store</h3>
      <p>Choose a workflow your team wants to automate.</p></div>
      <input type="search" aria-label="Search workflows" placeholder="Search workflows, systems or tasks"></div>
      <div class="os-filters" role="group" aria-label="Filter by industry">
      ${industries.map(label=>`<button data-sector="${label}" aria-pressed="${label===industry}">${label}</button>`).join('')}
      </div><div class="os-toolbar">${selector}<label>Team <select data-team-filter aria-label="Filter by team">
      <option value="">All teams</option>${teams.map(label=>`<option${team===label?' selected':''}>${safe(label)}</option>`).join('')}</select></label></div>
      <div class="os-results" aria-live="polite"></div>`;
    const input=main.querySelector('input');
    input.value=query;
    input.addEventListener('input',()=>{
      query=input.value;
      page=0;
      filterResults();
    });
    main.querySelector('[data-industry-filter]')?.addEventListener('change', event=>{
      selectIndustry(event.target.value);
      main.querySelector('[data-industry-filter]').focus({preventScroll:true});
    });
    main.querySelector('[data-team-filter]').addEventListener('change',event=>{
      team=event.target.value;
      page=0;
      filterResults();
    });
    filterResults();
  }

  function playbooks() {
    const relevant=apps.filter(a=>a.industry===playbookIndustry&&a.team);
    const teams=[...new Set(relevant.flatMap(app=>app.teams||[app.team]))];
    const sources=workflowSources[playbookIndustry]||[];
    main.innerHTML=nav()+`<h3>Role playbooks</h3><p>See the work each role owns and the workflows that support it.</p>
      <div class="os-filters" role="group" aria-label="Playbook industry">
      ${Object.keys(rolePlaybooks).map(label=>`<button type="button" data-playbook="${label}" aria-pressed="${label===playbookIndustry}">${label}</button>`).join('')}</div>
      <div class="os-playbooks">${rolePlaybooks[playbookIndustry].map(([role,work])=>`<section><h4>${safe(role)}</h4><p>${safe(work)}</p></section>`).join('')}</div>
      <h4>Workflow index by team</h4>
      ${teams.map(name=>`<details class="os-index"><summary>${safe(name)} <small>${relevant.filter(a=>(a.teams||[a.team]).includes(name)).length} workflows</small></summary>
        <ul>${relevant.filter(a=>(a.teams||[a.team]).includes(name)).map(a=>`<li><button type="button" data-preview="${a.id}">${safe(a.name)}</button></li>`).join('')}</ul></details>`).join('')}
      ${sources.length?`<details class="os-index"><summary>Employer research sources</summary><ul>${sources.map(source=>`
        <li><a href="${safe(source.url)}" target="_blank" rel="noopener noreferrer">${safe(source.name)}</a></li>`).join('')}</ul></details>`:''}`;
  }
  function render() {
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
        <b>${safe(run.app.name)}</b><span>${safe(typeof run.output==='string'?run.output:run.output.summary)}</span>
        <small>Sample run · ${safe(run.time)}</small></button>`).join(''):'<p>Run an interactive sample to see the result here.</p>');
    } else {
      main.innerHTML=nav()+'<h3>Saved workflows</h3>'+ (saved.size?`<div class="os-cards">${[...saved].map(id=>card(findApp(id))).join('')}</div>`:
        '<p>Save a workflow from its detail page to keep it here.</p><button class="os-primary" data-view="App Store">Explore workflows</button>');
    }
  }

  function preview(app, run) {
    if(!app) return;
    lastResult=run;
    const sample=sampleFor(app.id);
    const simulated=runnable(app);
    const route=routes[app.id]||industryDemo[app.industry];
    const linksToCurrent=route?.startsWith('/demos/freight.html#')&&logisticsWorkspace;
    main.innerHTML=`<button class="os-back" data-view="${view}">Back to ${view}</button>
      <header class="os-workflow-heading"><small>${safe(app.industry)}${app.team?' · '+safe(app.team):''}</small>
        <h3 tabindex="-1">${safe(app.name)}</h3><p>${safe(app.description)}</p></header>
      <dl class="os-workflow-meta">
        <div><dt>Trigger</dt><dd>${safe(app.trigger||'When a record is ready for review')}</dd></div>
        <div><dt>Systems used</dt><dd>${safe(Array.isArray(app.systems)?app.systems.join(', '):app.systems)}</dd></div>
        <div><dt>Output</dt><dd>${safe(app.output||'Reviewable work item')}</dd></div>
        <div><dt>Review</dt><dd>${safe(app.approval||'Reviewer confirms before acting on the result.')}</dd></div>
      </dl>
      <div class="os-detail${sample?' os-interactive-detail':''}"><div><h4>Workflow steps</h4><ol>${app.steps.map(step=>`<li>${safe(step)}</li>`).join('')}</ol>
      <button class="os-back" data-view="Connectors">Browse connectors</button></div>
      <div class="os-output"><b>${icon(symbol(app))} ${sample?.label||(simulated?'Interactive sample':'Illustrative example')}</b>
      ${sample?'<p>Set decision thresholds and evidence requirements, then apply them to fictional records.</p>'+runForm(app,sample,run?.values):
        `<p>${safe(app.example)}</p><p class="os-note">Workflow preview. An interactive run is unavailable for this item.</p>`}</div></div>
      ${run?`<section class="os-run-report" aria-label="Sample run result"><b>Sample run</b>${resultMarkup(run.output)}${appliedCriteria(sample,run.values)}
        <div class="os-actions"><button data-download="audit">Download run and criteria</button>${typeof run.output!=='string'?'<button data-download="csv">Download result CSV</button>':''}
        ${run.output.calendar?.length?'<button data-download="calendar">Download calendar (.ics)</button>':''}
        <button data-view="Runs">View run history</button></div></section>`:''}
      <div class="os-actions"><button data-toggle="${app.id}">${saved.has(app.id)?'Remove from saved workflows':'Save workflow'}</button>
      <button data-signup="${app.id}">Request early access</button>
      ${route?`<a class="os-action-link" href="${linksToCurrent?route.slice('/demos/freight.html'.length):route}">Open demo workspace</a>`:''}</div>
      <p class="os-note">Sample records only. Changes clear on reload.</p>`;
    main.querySelector('h3').focus({preventScroll:true});
  }

  function selectIndustry(label) {
    view='App Store';
    industry=label;
    if(rolePlaybooks[label]) playbookIndustry=label;
    team='';
    query='';
    page=0;
    render();
  }

  function recordRun(app,output,values) {
    const created=new Date();
    const run={app,output,values,createdAt:created.toISOString(),time:created.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
    runs.unshift(run);
    preview(app,run);
    main.querySelector('.os-run-report')?.scrollIntoView({block:'start'});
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
    recordRun(app,sample.run(settings),settings);
  });

  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    const action=button.dataset;
    if(action.connector) {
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
      selectIndustry(action.sector||'All apps');
      main.querySelector('[data-sector][aria-pressed="true"]')?.focus({preventScroll:true});
    } else if(action.turn) {
      page+=Number(action.turn);
      filterResults();
    } else if(action.preview) preview(findApp(action.preview));
    else if(action.result!==undefined) {
      const run=runs[Number(action.result)];
      if(run) {
        preview(run.app,run);
        main.querySelector('.os-run-report')?.scrollIntoView({block:'start'});
        return;
      }
    } else if(action.defaults) {
      preview(findApp(action.defaults));
    } else if(action.memoDownload&&lastResult) {
      saveMemo(lastResult.output,action.memoDownload);
    } else if(action.download&&lastResult) {
      if(action.download==='csv') saveRunCsv(lastResult.app,lastResult.output);
      else if(action.download==='audit') saveRunAudit(lastResult,sampleFor(lastResult.app.id));
      else if(action.download==='calendar') saveCalendar(lastResult.output);
    } else if(action.toggle) {
      if(saved.has(action.toggle)) saved.delete(action.toggle);
      else saved.add(action.toggle);
      button.textContent=saved.has(action.toggle)?'Remove from saved workflows':'Save workflow';
      return;
    } else return;
    if(compactFilters) {
      root.parentElement.scrollTop = 0;
    } else if(main.getBoundingClientRect().top<0) root.scrollIntoView({block:'start'});
  });
  return {
    root,
    openWorkflow(id) {
      const app = findApp(id);
      if (!app) return;
      selectIndustry(app.industry);
      preview(app);
    },
    open(route,sector) {
      if(sector&&industries.includes(sector)&&route!=='connections') selectIndustry(sector);
      else {
        view=route==='connections'?'Connectors':'App Store';
        render();
      }
    },
    reset() {
      saved.clear();
      connected.clear();
      runs.length=0;
      lastResult=undefined;
      connectorQuery='';
      industry='Logistics';
      team='';
      query='';
      page=0;
    }
  };
}
