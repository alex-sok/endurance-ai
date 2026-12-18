// Keep the poster for visitors who opt out of motion. Manual pause persists across scrolls.
const film = document.querySelector('.story-film video');
const control = document.querySelector('.story-film button');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const conserve = () => navigator.connection?.saveData || /(^|-)[23]g$/.test(navigator.connection?.effectiveType ?? "");
let paused = reduce.matches || conserve();
let visible = false;
film.addEventListener('playing', () => { film.dataset.started = ''; });
film.addEventListener('error', () => { delete film.dataset.started; });

function label() {
  const verb = film.paused ? 'Play' : 'Pause';
  control.setAttribute('aria-label', verb + ' ' + control.dataset.animation + ' animation');
}
function playWhenVisible() {
  if (paused || !visible || document.hidden) film.pause();
  else film.play().catch(label);
}
film.addEventListener('playing', label);
film.addEventListener('pause', label);
film.addEventListener('error', () => { control.hidden = true; });
control.hidden = false;
control.addEventListener('click', () => {
  paused = !film.paused;
  playWhenVisible();
});
reduce.addEventListener('change', event => {
  paused = event.matches || conserve();
  playWhenVisible();
});
document.addEventListener('visibilitychange', playWhenVisible);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  playWhenVisible();
}).observe(film);
