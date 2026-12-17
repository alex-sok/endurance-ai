export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g,c=>({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);

const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const compactDollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2});
const integers = new Intl.NumberFormat('en-US');
export const money = n => Number.isFinite(n) ? dollars.format(n) : '—';
export const compact = n => Number.isFinite(n) ? compactDollars.format(n) : '—';
export const number = n => Number.isFinite(n) ? integers.format(n) : '—';
export const pct = n => Number.isFinite(n) ? n.toFixed(1)+'%' : '—';
export const ratio = n => Number.isFinite(n) ? n.toFixed(2)+'×' : '—';
export const sumBy = (items,key) => items.reduce((total,row)=>total+(Number.isFinite(row[key]) ? row[key] : 0),0);

export const safeCells = items => items.map(escapeHtml);
export const table = (headers,rows) => `<div class="bw-table" tabindex="0" aria-label="Sample records"><table>
  <thead><tr>${headers.map(h=>`<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.length ? rows.map(row=>`<tr>${row.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('') :
    `<tr><td colspan="${headers.length}">No records in this view.</td></tr>`}</tbody></table></div>`;

export const card = (heading,body) => `<section class="bw-card"><h2>${escapeHtml(heading)}</h2>${body}</section>`;
export const title = (heading,description) => `<header class="bw-title"><span class="bw-badge">Fictional workspace</span><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(description)}</p></header>`;
export const stats = items => `<div class="bw-kpis">${items.map(([label,value])=>`<div class="bw-kpi"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}</div>`;
export const link = (hash,label,primary=false) => `<a class="bw-button${primary?' demo-primary':''}" href="#${escapeHtml(hash)}">${escapeHtml(label)}</a>`;
export const action = (label,kind,id,primary=false) => `<button type="button" class="bw-button${primary?' demo-primary':''}" data-${kind}="${escapeHtml(id)}">${escapeHtml(label)}</button>`;
export const tableFilter = (label,field) => `<div class="bw-toolbar"><label>${escapeHtml(label)}<input type="search" data-filter="${escapeHtml(field)}" placeholder="${escapeHtml(label)}"></label></div>`;

export function download(name, content, type='text/plain') {
  const href = URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = name;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(href),1000);
}

export function downloadCsv(name,headers,rows) {
  const quote = value => '"' + String(value ?? '').replace(/"/g,'""') + '"';
  download(name,[headers,...rows].map(row=>row.map(quote).join(',')).join('\r\n'),'text/csv');
}
