const film = document.querySelector('.fo-motion video');
const toggle = document.querySelector('.fo-motion button');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const conserve = () => navigator.connection?.saveData || /(^|-)[23]g$/.test(navigator.connection?.effectiveType ?? "");
let paused = reducedMotion.matches || conserve();
let visible = false;
film.addEventListener('playing', () => { film.dataset.started = ''; });
film.addEventListener('error', () => { delete film.dataset.started; });

function updatePlayback() {
  if (paused || !visible || document.hidden) film.pause();
  else film.play().catch(() => { /* The poster and play button remain available. */ });
}

function updateToggle() {
  toggle.setAttribute('aria-label', film.paused ? 'Play chart animation' : 'Pause chart animation');
}

film.addEventListener('playing', updateToggle);
film.addEventListener('pause', updateToggle);
toggle.hidden = false;
toggle.addEventListener('click', () => {
  paused = !film.paused;
  updatePlayback();
});
reducedMotion.addEventListener('change', event => {
  paused = event.matches || conserve();
  updatePlayback();
});
document.addEventListener('visibilitychange', updatePlayback);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
}).observe(film);

for (const button of document.querySelectorAll('[data-example]')) {
  const dialog = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    dialog.showModal();
    if (dialog === guide) showStep(0, !reducedMotion.matches);
    dialog.scrollTop = 0;
  });
}
for (const dialog of document.querySelectorAll('.fo-dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

// The same three steps can be read manually or viewed in sequence.
const guide = document.querySelector('#deposit-guide');
const steps = [...guide.querySelectorAll('[aria-pressed]')];
const captions = guide.querySelectorAll('.fo-guide-caption p');
const play = guide.querySelector('.fo-guide-caption button');
let step = 0;
let advance;

function showStep(index, playing) {
  clearTimeout(advance);
  step = index;
  steps.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    captions[i].hidden = i !== index;
  });
  if (index === steps.length - 1) {
    play.setAttribute('aria-label', 'Replay walkthrough');
  } else if (playing) {
    play.setAttribute('aria-label', 'Pause walkthrough');
    advance = setTimeout(() => showStep(index + 1, true), 4200);
  } else {
    play.setAttribute('aria-label', 'Play walkthrough');
  }
}

guide.addEventListener('close', () => clearTimeout(advance));
steps.forEach((button, i) => button.addEventListener('click', () => showStep(i, false)));
play.addEventListener('click', () => showStep(step === steps.length - 1 ? 0 : step,
  play.getAttribute('aria-label') !== 'Pause walkthrough'));
