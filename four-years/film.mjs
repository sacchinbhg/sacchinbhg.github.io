const section = document.querySelector('#four-years');
const film = section.querySelector('video');
const play = section.querySelector('#play-film');
const sound = section.querySelector('#sound');
const seek = section.querySelector('input');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false, stopped = false;
function start() {
  film.play().catch(() => { play.textContent = film.error ? 'Retry' : 'Play'; });
}
function sync() {
  if (!visible || document.hidden) film.pause();
  else if (!stopped && !reduce.matches && !film.ended) start();
}
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .65;
  sync();
}, {threshold: .65}).observe(section);
document.addEventListener('visibilitychange', sync);
reduce.addEventListener('change', () => { if (reduce.matches) film.pause(); });
function toggle() {
  stopped = !film.paused;
  if (stopped) film.pause();
  else {
    if (film.error) film.load();
    start();
  }
}
play.onclick = film.onclick = toggle;
film.onplay = () => { play.textContent = 'Pause'; };
film.onpause = () => { play.textContent = 'Play'; };
film.onended = () => { play.textContent = 'Replay'; };
document.addEventListener('keydown', event => {
  if ((event.target !== section && event.target !== document.body) || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === ' ') { event.preventDefault(); toggle(); }
  if (event.key === 'm') sound.click();
  if (['ArrowRight','ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    film.currentTime = Math.max(0, Math.min(+seek.max, film.currentTime + (event.key === 'ArrowRight' ? 5 : -5)));
  }
});
sound.onclick = () => {
  film.muted = !film.muted;
  sound.textContent = film.muted ? 'Unmute' : 'Mute';
  sound.setAttribute('aria-pressed', String(!film.muted));
};
seek.oninput = () => { film.currentTime = seek.valueAsNumber; };
film.onloadedmetadata = () => {
  seek.max = film.duration;
  updateTime();
};
film.ontimeupdate = updateTime;
function updateTime() {
  seek.value = film.currentTime;
  seek.style.setProperty('--time', seek.value / seek.max * 100 + '%');
  const seconds = Math.max(0, Math.ceil(seek.max - film.currentTime));
  section.querySelector('#film-clock').textContent =
    Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

const expand = section.querySelector('#expand-film');
const canExpand = document.fullscreenEnabled && section.requestFullscreen;
expand.hidden = !(canExpand || film.webkitEnterFullscreen);
let idle;
function showControls() {
  section.classList.remove('hide-controls');
  clearTimeout(idle);
  if (document.fullscreenElement === section && !film.paused) {
    idle = setTimeout(() => section.classList.add('hide-controls'), 2300);
  }
}
expand.onclick = async () => {
  try {
    if (document.fullscreenElement === section) await document.exitFullscreen();
    else if (canExpand) await section.requestFullscreen();
    else film.webkitEnterFullscreen();
  } catch {
    // Embedded browsers can disallow fullscreen even when the API is present.
    film.controls = true;
    expand.hidden = true;
  }
};
document.addEventListener('fullscreenchange', () => {
  const full = document.fullscreenElement === section;
  expand.title = full ? 'Exit fullscreen' : 'Enter fullscreen';
  expand.setAttribute('aria-label', expand.title);
  expand.querySelector('path').setAttribute('d', full
    ? 'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6'
    : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
  showControls();
});
for (const name of ['pointermove','pointerdown','focusin','keydown']) {
  section.addEventListener(name, showControls);
}
film.addEventListener('play', showControls);
film.addEventListener('pause', showControls);
document.addEventListener('keydown', e => {
  if (e.key === 'f' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && !expand.hidden) expand.click();
});
