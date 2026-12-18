// A dedicated document keeps the book's print rules out of all four workspaces.
export function openBook(generate, kind = 'bov', page = 1) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'os-book-dialog';
    dialog.setAttribute('aria-label', kind === 'ppm' ? 'Private placement memorandum' : 'Broker opinion of value');
    const frame = document.createElement('iframe');
    frame.title = kind === 'ppm' ? 'Institutional PPM Builder sample memorandum' : 'BOV Generator sample book';
    frame.src = '/demos/' + kind + '.html' + (generate ? '#run' : '#page=' + page);
    frame.addEventListener('book-ready', event => resolve(event.detail), {once:true});
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(null);
      if(generate) document.querySelector('#store-root [data-open-book]')?.focus({preventScroll:true});
    }, {once:true});
    dialog.append(frame);
    document.body.append(dialog);
    dialog.showModal();
    window.frameElement?.scrollIntoView({block:'center'});
    frame.focus();
  });
}
