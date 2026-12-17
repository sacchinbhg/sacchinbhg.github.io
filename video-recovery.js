// Keep the still and surrounding story available if media fails.
for (const film of document.querySelectorAll('video')) {
  const portrait = film.classList.contains('about-portrait');
  const belief = film.closest('.belief');
  const notice = document.createElement('div');
  notice.className = 'film-failure';
  notice.hidden = true;
  const text = document.createElement('span');
  text.setAttribute('role', 'status');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry video';
  notice.append(text, retry);
  if (portrait) {
    const wrap = document.createElement('div');
    film.before(wrap);
    wrap.append(film, notice);
  } else film.after(notice);

  const toggle = belief?.querySelector('figcaption button');
  function failed() {
    notice.hidden = false;
    text.textContent = 'Video unavailable.';
    retry.disabled = false;
    if (toggle) toggle.hidden = true;
    if (!portrait) film.controls = false;
  }
  film.addEventListener('error', failed);
  if (film.error) failed();
  retry.onclick = () => {
    text.textContent = 'Trying again…';
    retry.disabled = true;
    film.load();
    film.play().then(() => {
      if (belief && (belief.hidden || belief.inert)) film.pause();
      else film.dispatchEvent(new Event('film-recovered'));
      if (toggle) toggle.hidden = false;
      if (!portrait && !belief) film.controls = true;
      notice.hidden = true;
      if (!belief?.hidden) {
        if (toggle) toggle.focus({preventScroll:true});
        else if (!portrait) film.focus({preventScroll:true});
      }
    }).catch(failed);
  };
}
