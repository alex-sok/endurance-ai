const get = id => document.getElementById(id);
const stage = get('stage');
const book = get('book');
const jump = get('jump');
const sections = get('sections');
const close = get('close');
const dialog = window.frameElement?.closest('dialog.os-book-dialog');
let current = 0;
let enlarged = false;

if (dialog) {
  close.hidden = false;
  close.onclick = () => dialog.close();
}

function fit() {
  const page = book.children[current];
  if (!page) return;
  const gutter = stage.clientWidth < 650 ? 16 : 44;
  const width = page.offsetWidth, height = page.offsetHeight;
  const scale = Math.min((stage.clientWidth-gutter)/width, (stage.clientHeight-gutter)/height);
  const size = enlarged ? Math.max(1.05,scale*1.5) : scale;
  book.style.transform = 'scale('+size+')';
  get('bounds').style.width = width*size+'px';
  get('bounds').style.height = height*size+'px';
}

function show(index) {
  if (index < 0 || index >= book.children.length) return;
  current = index;
  for (const [i, page] of Array.from(book.children).entries()) {
    page.classList.toggle('current', i===index);
    const link = sections.children[i];
    if (i===index) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  const active = sections.children[index];
  if (active.offsetTop < sections.scrollTop || active.offsetTop + active.offsetHeight > sections.scrollTop + sections.clientHeight)
    sections.scrollTop = active.offsetTop - sections.clientHeight/2;
  jump.selectedIndex = index;
  get('counter').textContent = (index+1)+' / '+book.children.length;
  get('previous').disabled = index===0;
  get('next').disabled = index===book.children.length-1;
  fit();
  stage.scrollTo(0,0);
}

function view(pages,details) {
  book.innerHTML = pages.map(page=>page.html).join('');
  import('./aerial-map.js').then(mod => mod.mountAerialMaps(book)).catch(()=>{});
  pages.forEach(({title},index) => {
    jump.add(new Option(title, index));
    const link = document.createElement('button');
    const number = document.createElement('span');
    number.textContent = String(index+1).padStart(2,'0');
    link.append(number, title);
    link.onclick = () => show(index);
    sections.append(link);
  });
  jump.onchange = () => show(jump.selectedIndex);
  get('previous').onclick = () => show(current-1);
  get('next').onclick = () => show(current+1);
  get('zoom').onclick = () => {
    enlarged = !enlarged;
    get('zoom').textContent = enlarged ? 'Fit page' : 'Zoom in';
    fit();
    stage.scrollTo(0,0);
  };
  get('download').onclick = () => {
    // Some embedded demo hosts sandbox modal dialogs, including print.
    const host = window.frameElement?.ownerDocument.defaultView.frameElement;
    if (host?.hasAttribute('sandbox') && !host.sandbox.contains('allow-modals')) {
      window.open(location.pathname+'#print', '_blank', 'noopener');
    } else window.print();
  };
  const sale=get('sale');
  function inspect(target) {
    get('sale-record').innerHTML=details[target.dataset.sale];
    sale.showModal();
  }
  book.addEventListener('click',event=>{
    const item=event.target.closest('[data-sale]');
    if (item) inspect(item);
    const target = event.target.closest('[data-page]');
    if (target) {
      show(Number(target.dataset.page)-1);
      stage.focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event=>{
    if (sale?.open) return;
    if ((event.key==='Enter'||event.key===' ') && event.target.matches('[data-sale]')) {
      event.preventDefault();
      inspect(event.target);
      return;
    }
    if (event.target===jump || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
      event.preventDefault();
      show(current + (event.key==='ArrowLeft' ? -1 : 1));
    }
  });
  get('progress').hidden = true;
  get('reader').hidden = get('download').hidden = get('zoom').hidden = false;
  const requested=Number(new URLSearchParams(location.hash.slice(1)).get('page'));
  show(Number.isInteger(requested) && requested>=1 && requested<=pages.length ? requested-1 : 0);
  new ResizeObserver(fit).observe(stage);
}

async function step(label, property) {
  if (location.hash!=='#run') return;
  get('source').textContent = property;
  const list = document.querySelector('#progress ol');
  const item = document.createElement('li');
  item.textContent = label;
  list.append(item);
  const progress = document.querySelector('progress');
  progress.max = 5;
  progress.value = list.children.length;
  await new Promise(done=>setTimeout(done,550));
}

async function start() {
  const ppm = document.body.dataset.book === 'ppm';
  const { generateBook } = ppm ? await import('./ppm-book.js') : await import('./bov-book.js');
  const {pages, details, summary, property} = await generateBook(step);
  document.title = property + (ppm ? ' | Private Placement Memorandum' : ' | Broker Opinion of Value');
  view(pages,details);
  if (dialog) window.frameElement.dispatchEvent(new CustomEvent('book-ready',{detail:{summary}}));
  if (location.hash==='#print') {
    await Promise.all(Array.from(document.images, img=>img.decode().catch(()=>{})));
    window.print();
  }
}
start().catch(error=>{
  console.error(error);
  get('error').textContent = 'The book could not be assembled. Close it and run the sample again.';
});
