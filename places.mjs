// Current location stays visible while previous cities rotate.
const host = document.querySelector('.places');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (host) {
  const places = [...host.querySelectorAll('.place-cycle .place')];
  let index = 0, timer;
  function show() {
    places.forEach((place, i) => {
      place.classList.toggle('is-on', i === index);
      place.classList.toggle('is-off', i !== index);
    });
  }
  function sync() {
    clearInterval(timer);
    host.classList.toggle('is-cycling', !reduce.matches);
    if (reduce.matches || document.hidden) return;
    show();
    timer = setInterval(() => {
      index = (index + 1) % places.length;
      show();
    }, 3800);
  }
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
}

// The portrait converges from noise on a loop; hold the finished frame for reduced motion.
const portrait = document.querySelector('video.about-portrait');
if (portrait && reduce.matches) { portrait.removeAttribute('autoplay'); portrait.pause(); }
