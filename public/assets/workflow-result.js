export const escapeText = value => String(value ?? '').replace(/[&<>"']/g,c=>({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);

export function defaultParameters(sample) {
  return Object.fromEntries(sample.fields.map(field=>[field.key,field.value]));
}

function fieldMarkup(field,values) {
  const value=values[field.key]??field.value;
  const name=escapeText(field.key);
  const text=field.help?`<small id="help-${name}">${escapeText(field.help)}</small>`:'';
  const described=field.help?` aria-describedby="help-${name}"`:'';
  return `<label><span>${escapeText(field.label)}</span>
    ${field.type==='select'?`<select name="${name}"${described}>${field.options.map(option=>
      `<option${option===value?' selected':''}>${escapeText(option)}</option>`).join('')}</select>`:
      `<input type="${field.type}" name="${name}" value="${escapeText(value)}"${field.min!==undefined?' min="'+escapeText(field.min)+'"':''}${field.max!==undefined?' max="'+escapeText(field.max)+'"':''}${field.step?' step="'+field.step+'"':''}${described} required>`}
    ${text}</label>`;
}

export function runForm(app,sample,values=defaultParameters(sample)) {
  const groups=Object.groupBy(sample.fields,field=>field.group||'Decision criteria');
  return `<form class="os-run-form" data-run-form="${app.id}">
    ${sample.policy?`<p class="os-policy">${escapeText(sample.policy)}</p>`:''}
    <div class="os-policy-groups">
      ${Object.entries(groups).map(([label,fields])=>`<fieldset>
      <legend>${escapeText(label)}</legend>
      ${fields.map(field=>fieldMarkup(field,values)).join('')}
      </fieldset>`).join('')}
    </div>
    <div class="os-run-form-actions"><button type="submit" class="os-primary">Run on sample data</button>
    ${sample.fields.length?`<button type="button" data-defaults="${app.id}">Restore defaults</button>`:''}</div>
    <p class="os-run-error" role="status"></p>
  </form>`;
}

export function appliedCriteria(sample,values) {
  if(!sample||!values) return '';
  return `<details class="os-applied-criteria"><summary>Applied decision criteria</summary>
    <dl>${sample.fields.map(field=>`<div><dt>${escapeText(field.label)}</dt><dd>${escapeText(values[field.key])}</dd></div>`).join('')}</dl>
  </details>`;
}

function decisionBreakdown(output) {
  const idx=output.decisionColumn ? output.headers.indexOf(output.decisionColumn) :
    output.headers.findIndex(header=>['decision','disposition','recommendation','close decision'].includes(header.toLowerCase()));
  if(idx<0||!output.rows.length) return '';
  const counts=new Map();
  for(const row of output.rows) {
    const label=String(row[idx]).split(' · ')[0];
    counts.set(label,(counts.get(label)||0)+1);
  }
  return `<ul class="os-decision-summary" aria-label="Decision breakdown">${[...counts].map(([label,count])=>
    `<li><strong>${count}</strong> ${escapeText(label)}</li>`).join('')}</ul>`;
}

export function readParameters(form,sample) {
  const data=new FormData(form);
  return Object.fromEntries(sample.fields.map(field=>[
    field.key,field.type==='number'?Number(data.get(field.key)):String(data.get(field.key))
  ]));
}

export function resultMarkup(output) {
  if (typeof output==='string') return `<p>${escapeText(output)}</p>`;
  return `<h4>${escapeText(output.title)}</h4><p>${escapeText(output.summary)}</p>${decisionBreakdown(output)}
    <div class="os-report-scroll" tabindex="0" aria-label="Workflow result table"><table><thead><tr>
      ${output.headers.map(h=>`<th scope="col">${escapeText(h)}</th>`).join('')}
    </tr></thead><tbody>${output.rows.length?output.rows.map(row=>`<tr>${row.map(cell=>`<td>${escapeText(cell)}</td>`).join('')}</tr>`).join(''):
      `<tr><td colspan="${output.headers.length}">No records match these settings.</td></tr>`}</tbody></table></div>
    ${output.documents?.length?`<div class="os-run-documents"><h4>Generated IC memo drafts</h4>
      ${output.documents.map(document=>`<details class="os-index"><summary>${escapeText(document.title)}</summary>
        <dl>${document.sections.map(([label,text])=>`<div><dt>${escapeText(label)}</dt><dd>${escapeText(text)}</dd></div>`).join('')}</dl>
        <button type="button" data-memo-download="${escapeText(document.id)}">Download memo</button></details>`).join('')}</div>`:''}
    ${output.notes?.length?`<details class="os-run-notes"><summary>Assumptions, review notes and draft recommendations</summary>
      <ul>${output.notes.map(note=>`<li>${escapeText(note)}</li>`).join('')}</ul></details>`:''}`;
}

function saveFile(filename,content,type) {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function saveRunCsv(app,output) {
  const quote = value=>'"'+String(value??'').replaceAll('"','""')+'"';
  const csv=[output.headers,...output.rows].map(row=>row.map(quote).join(',')).join('\r\n');
  saveFile(app.id+'-sample.csv',csv,'text/csv;charset=utf-8');
}

export function saveCalendar(output) {
  const encode = value=>String(value).replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;');
  const date = s=>s.replaceAll('-','');
  const events=output.calendar.flatMap(r=>[
    'BEGIN:VEVENT','UID:'+r.id+'@sample.brainos','DTSTAMP:20261211T160000Z',
    'DTSTART;VALUE=DATE:'+date(r.date),'SUMMARY:'+encode('[Demo] '+r.name),'CLASS:PRIVATE','TRANSP:TRANSPARENT',
    'DESCRIPTION:'+encode(r.source+' | Owner: '+r.owner+' | Fictional brainOS sample event.'),
    'BEGIN:VALARM','TRIGGER:-P'+r.notice+'D','ACTION:DISPLAY','DESCRIPTION:'+encode('[Demo] '+r.name),
    'END:VALARM','END:VEVENT'
  ]);
  const encoder=new TextEncoder();
  const fold=line=>{
    const segments=[''];
    let size=0;
    for(const char of line) {
      const bytes=encoder.encode(char).length;
      if(size+bytes>75) {segments.push(' ');size=1;}
      segments[segments.length-1]+=char;
      size+=bytes;
    }
    return segments.join('\r\n');
  };
  const calendar=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//brainOS//Fictional compliance demo//EN','CALSCALE:GREGORIAN',...events,'END:VCALENDAR',''];
  saveFile('brainos-demo-compliance.ics',calendar.map(fold).join('\r\n'),'text/calendar;charset=utf-8');
}

export function saveMemo(output,id) {
  const memo=output.documents?.find(item=>item.id===id);
  if(memo) saveFile(id+'-sample-ic-memo.txt',[memo.title,...memo.sections.map(([title,text])=>title+'\n'+text)].join('\n\n'),'text/plain;charset=utf-8');
}

export function saveRunAudit(run,sample) {
  const criteria=sample.fields.map(field=>({label:field.label,key:field.key,value:run.values[field.key]}));
  const data={workflow:run.app.id,createdAt:run.createdAt,source:'Fictional brainOS staging records',criteria,result:run.output};
  saveFile(run.app.id+'-sample-run.json',JSON.stringify(data,null,2),'application/json');
}
