import { scenarios } from './chat-scenarios.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);

const triggers = {
  logistics:[/\bmcleod\b|\bpost\b/,/\bbill\w*/,/\blate\b|untracked/,/invoice|audit/,/commission|payout/,/\brate\b|confirm/,/proof|\bpod\b/,/margin/,/shift|handoff/,/payment|reply/],
  'real-estate':[/screen|broker email|past five|past 5|last five|last 5/,/rank/,/stress|downside/,/passes|passed|rejected/,/diligence/,/criteria|mandate/,/compare/,/purchase volume/,/barely|risk|cutoff/,/committee/],
  construction:[/\bwip\b/,/cash|13 week/,/past due|overdue|receivable/,/retainage/,/forecast/,/pay application|payapp/,/labor|manpower/,/bid/,/\brfi\b/,/friday|brief/],
  dealership:[/15|group|all stores/,/inventory|aged/,/gross/,/commission|payout/,/service/,/lead/,/retention|outreach/,/\boem\b/,/close|month.end/,/visit/]
};

function markup(report) {
  return `<section class="bc-answer"><h3>${escape(report.title)}</h3><p>${escape(report.summary)}</p>
    <div class="bc-table" tabindex="0" aria-label="Supporting sample records"><table>
      <thead><tr>${report.headers.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead>
      <tbody>${report.rows.map(row=>`<tr>${row.map(cell=>`<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div><p class="bc-next"><strong>Next step</strong> ${escape(report.next)}</p>
      ${report.action ? `<button class="bc-send" type="button" data-bc-queue>${escape(report.action)}</button>` : ''}
    </section>`;
}

export function mountChat(kind, {provider} = {}) {
  const prompts = scenarios(kind,provider);
  const dialog = document.createElement('dialog');
  dialog.className = 'bc-dialog';
  dialog.setAttribute('aria-labelledby','brain-chat-title');
  dialog.innerHTML = `<header class="bc-header"><div><h2 id="brain-chat-title">BrainOS Chat</h2><p>Interactive demo · Fictional records</p></div>
      <button class="bc-close" type="button" aria-label="Close BrainOS Chat">×</button></header>
    <details class="bc-examples" open><summary><span>Sample questions</span><small>Choose one to run</small></summary>
      <div class="bc-prompts">${prompts.map(([id, prompt])=>`<button type="button" data-bc-prompt="${id}">${escape(prompt)}</button>`).join('')}</div>
    </details><div class="bc-body"><div class="bc-transcript" aria-live="polite" aria-busy="false"></div></div>
    <form class="bc-composer"><label for="bc-question">Ask about the sample workspace</label><div>
      <input id="bc-question" name="question" type="text" placeholder="Ask a question…" required maxlength="300">
      <button class="bc-send" type="submit">Send</button></div></form>`;
  document.body.append(dialog);
  const examples = dialog.querySelector('.bc-examples');
  const transcript = dialog.querySelector('.bc-transcript');
  const scrollBody = dialog.querySelector('.bc-body');
  const scrollToMessage = element => {
    if (element) scrollBody.scrollTop += element.getBoundingClientRect().top - scrollBody.getBoundingClientRect().top;
  };
  const promptToggle = examples.querySelector('summary');
  const form = dialog.querySelector('form');
  const input = form.elements.question;
  let opener;
  let pending = false;
  let timer;

  function submit(question, id) {
    if (!question || pending) return;
    let scenario = prompts.find(item => item[0] === id || item[1].toLowerCase() === question.toLowerCase());
    if (!scenario) {
      const index = triggers[kind].findIndex(pattern => pattern.test(question.toLowerCase()));
      scenario = prompts[index];
    }
    if (kind === 'logistics' && scenario?.[0] === 'post') {
      const ids = [...question.toUpperCase().matchAll(/\bMF-\d+\b/g)].map(match => match[0]);
      if (ids.some(id => !['MF-1042','MF-1051'].includes(id))) scenario = undefined;
    }
    input.value = '';
    examples.open = false;
    if (id) promptToggle.focus({preventScroll:true});
    transcript.insertAdjacentHTML('beforeend', `<div class="bc-question">${escape(question)}</div><div class="bc-progress">Checking sample records…</div>`);
    const progress = transcript.lastElementChild;
    scrollToMessage(progress);
    pending = true;
    transcript.setAttribute('aria-busy','true');
    form.querySelector('button').disabled = true;
    dialog.querySelectorAll('[data-bc-prompt]').forEach(button=>{button.disabled=true;});
    timer = setTimeout(() => {
      progress.remove();
      try {
        transcript.insertAdjacentHTML('beforeend', scenario ? markup(scenario[2](question)) :
          '<p class="bc-progress">I couldn’t match this question to the sample records. Try one of the ten prompts for this workspace.</p>');
      } finally {
        pending = false;
        transcript.setAttribute('aria-busy','false');
        form.querySelector('button').disabled = false;
        dialog.querySelectorAll('[data-bc-prompt]').forEach(button=>{button.disabled=false;});
        if (dialog.open) scrollToMessage(transcript.lastElementChild);
      }
    }, 340);
  }

  function open(trigger) {
    opener = trigger;
    if (!dialog.open) dialog.showModal();
    if (window.innerWidth < 600) window.frameElement?.scrollIntoView({block:'center'});
    promptToggle.focus({preventScroll:true});
  }

  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.classList.contains('bc-close') || event.target === dialog) dialog.close();
    if (button?.dataset.bcPrompt) {
      const item = prompts.find(([id]) => id === button.dataset.bcPrompt);
      submit(item[1],item[0]);
    }
    if (button?.hasAttribute('data-bc-queue')) {
      button.disabled = true;
      button.textContent = 'Queued in demo';
      button.insertAdjacentHTML('afterend','<p role="status">Saved in this chat session. External systems have received no changes.</p>');
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    submit(input.value.trim());
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-brain-chat]');
    if (trigger) {
      event.preventDefault();
      open(trigger);
    }
  });
  return {open, reset() {
    clearTimeout(timer);
    pending = false;
    transcript.setAttribute('aria-busy','false');
    form.querySelector('button').disabled = false;
    dialog.querySelectorAll('[data-bc-prompt]').forEach(button=>{button.disabled=false;});
    transcript.replaceChildren();
    examples.open = true;
  }};
}

const initialKind = document.body.dataset.brainChatWorkspace;
if (initialKind) mountChat(initialKind, {provider:()=>window.brainChatData?.()});
