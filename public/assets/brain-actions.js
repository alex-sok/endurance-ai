/* Self-contained sample console. Only the displayed records are available. */
(() => {
  const one = selector => document.querySelector(selector);
  const pop = one('#askPop');
  const launcher = one('#askFab');
  const answer = pop.querySelector('.answer-preview');
  const questions = [...pop.querySelectorAll('.ask-sg')];
  const examples = [
    'Magnolia Crossing · 8% preferred return, 70/30 split, 88% LP and 12% GP. Four sources in Recent answers.',
    'Year 3 NOI is $4.6M against a $4.4M projection, 4.5% ahead of plan. Two sources in Recent answers.',
    'Cedar Ridge · $18.4M at SOFR + 165 basis points, maturing in 2031. Three sources in Recent answers.'
  ];
  questions.forEach((button, i) => button.addEventListener('click', () => {
    answer.textContent = examples[i];
    for (const q of questions) q.setAttribute('aria-pressed', String(q === button));
  }));
  function openQuestions() {
    if (pop.hidden) launcher.click();
    questions[0].focus();
  }
  launcher.setAttribute('aria-controls','askPop');
  launcher.setAttribute('aria-expanded','false');
  launcher.addEventListener('click', () => launcher.setAttribute('aria-expanded',String(!pop.hidden)));
  one('.search').addEventListener('click',openQuestions);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !pop.hidden) {launcher.click(); launcher.focus()}
    if((event.metaKey||event.ctrlKey) && event.key.toLowerCase()==='k') {event.preventDefault();openQuestions()}
  });
  one('#sideNav').addEventListener('click',event=>{
    const item=event.target.closest('[data-id]');
    if(!item)return;
    if(!pop.hidden)launcher.click();
    for (const link of document.querySelectorAll('.side-item')) {
      if(link===item)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    const title=one('#view-'+item.dataset.id+' h1');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
  });
  function exportData(){
    const link=document.createElement('a');
    const result=one('#view-today').innerText;
    link.href=URL.createObjectURL(new Blob([result],{type:'text/plain;charset=utf-8'}));
    link.download='brain-sample.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function filterRecords(view){
    let field = view.querySelector('.sample-filter');
    if (!field) {
      field=document.createElement('input');
      field.type='search';
      field.className='sample-filter';
      field.placeholder='Filter sample records';
      field.setAttribute('aria-label',field.placeholder);
      view.querySelector('.pagehead').after(field);
      field.addEventListener('input',()=>{
        for (const row of view.querySelectorAll('tbody tr,.mem-card')) {
          row.hidden=!row.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
        }
      });
    }
    field.focus();
  }
  for(const button of document.querySelectorAll('.view button.btn')){
    const label=button.textContent.trim();
    const view=button.closest('.view');
    if(label==='Export')button.addEventListener('click',exportData);
    else if(/Ask the Brain|New question/.test(label))button.addEventListener('click',openQuestions);
    else if(/resolve|draft with/i.test(label) && view.id==='view-today'){
      button.textContent='Review pending items';
      button.addEventListener('click',()=>one('[data-id="review"]').click());
    } else if(view.id==='view-review' && button.closest('.review-card') && button.classList.contains('btn-dark')){
      const card=button.closest('.review-card');
      button.textContent='Mark reviewed';
      button.setAttribute('aria-pressed','false');
      const badge=card.querySelector('.pill');
      const original=badge.innerHTML;
      button.addEventListener('click',()=>{
        const mark=button.getAttribute('aria-pressed')==='false';
        button.setAttribute('aria-pressed',String(mark));
        button.textContent=mark?'Undo review':'Mark reviewed';
        if(mark)badge.textContent='Reviewed in demo';
        else badge.innerHTML=original;
      });
    } else if(view.querySelector('tbody tr') && button===view.querySelector('.pagehead-acts button') && view.id!=='view-today'){
      button.textContent='Filter records';
      button.addEventListener('click',()=>filterRecords(view));
    } else button.remove();
  }
})();
