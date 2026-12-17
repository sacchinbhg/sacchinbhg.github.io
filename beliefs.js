(() => {
  'use strict';
  // The complete essay lives in the HTML. Enhance it one revision at a time.
  const section = document.querySelector('#beliefs');
  if (!section || !window.IntersectionObserver || !window.ResizeObserver) return;
  const slides = [...section.querySelectorAll('.belief')];
  const track = section.querySelector('.beliefs-track');
  const controls = section.querySelector('.beliefs-controls');
  const status = section.querySelector('[role=status]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const number = n => String(n).padStart(2, '0');
  const seen = new Set();
  let current = 0;
  let playing = !reduced.matches;
  let visible = false;

  function button(text, label) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = text;
    if (label) el.setAttribute('aria-label', label);
    return el;
  }

  // Measure the actual lines after wrapping. Each stroke has a different bow,
  // pressure and taper, including on the short last line of a quotation.
  const strokes = [
    'M0 6 Q4 3 17 4 C39 5 64 1 83 3 Q95 3 100 2 Q99 4 93 4 C60 4 35 8 13 6 Q5 6 0 7Z',
    'M0 5 Q8 3 24 4 C49 2 68 6 90 4 L100 4 Q98 6 91 6 C72 8 51 4 24 6 Q10 5 1 7Z',
    'M0 7 Q3 4 17 5 C33 5 48 2 71 4 Q93 4 100 3 L98 5 Q89 6 71 6 C50 4 28 8 7 7Z'
  ];
  function ink(slide) {
    const old = slide.querySelector('.belief-old');
    if (!old) return [];
    old.querySelectorAll('svg').forEach(el => el.remove());
    const box = old.getBoundingClientRect();
    const lines = [...old.querySelector('s').getClientRects()].filter(r => r.width);
    old.classList.toggle('has-ink', !!lines.length);
    return lines.map((line, i) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 10');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', strokes[(current + i) % strokes.length]);
      svg.append(path);
      Object.assign(svg.style, {
        left: (line.left - box.left - 4) + 'px',
        top: (line.top - box.top + line.height / 2 - 4) + 'px',
        width: (line.width + 9) + 'px'
      });
      old.append(svg);
      return svg;
    });
  }

  function reveal() {
    const slide = slides[current];
    if (seen.has(slide)) return;
    seen.add(slide);
    slide.classList.remove('waiting');
    const marks = ink(slide);
    if (reduced.matches || !marks.length || !slide.animate) return;
    let delay = 760;
    for (const mark of marks) {
      const duration = 280 + 470 * mark.clientWidth / slide.querySelector('.belief-old').clientWidth;
      mark.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
        { duration, delay, easing: 'cubic-bezier(.45,0,.22,1)', fill: 'backwards' });
      delay += duration + 55;
    }
    slide.querySelector('.belief-new').animate(
      [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
      { duration: 440, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
    );
  }

  function syncFilm() {
    const slide = slides[current];
    const film = slide.querySelector('video');
    const toggle = slide.querySelector('figcaption button');
    const label = on => {
      toggle.textContent = on ? 'Pause' : 'Play';
      toggle.setAttribute('aria-label', toggle.textContent + ' this film');
    };
    label(playing);
    if (!visible || !playing || document.hidden) {
      film.pause();
      return;
    }
    film.play().catch(error => {
      if (error.name !== 'AbortError' && slide === slides[current]) {
        playing = false;
        label(false);
      }
    });
  }

  const filmObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target !== slides[current].querySelector('video')) continue;
      visible = entry.isIntersecting;
      syncFilm();
    }
  });
  const thoughtObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === slides[current].querySelector('.belief-new') && entry.intersectionRatio >= .45) reveal();
    }
  }, { threshold: .45 });

  const historyList = document.createElement('aside');
  historyList.className = 'belief-history';
  const heading = document.createElement('h4');
  heading.textContent = 'What I’ve kept so far';
  const stops = slides.map((slide, i) => {
    const stop = button(slide.dataset.topic, 'Belief ' + (i + 1) + ', ' + slide.dataset.topic);
    stop.onclick = () => show(i);
    track.append(stop);

    const figure = slide.querySelector('figure');
    const side = document.createElement('div');
    side.className = 'belief-side';
    figure.before(side);
    side.append(figure);
    const toggle = button('Play');
    figure.querySelector("video").addEventListener("film-recovered", () => { playing = true; syncFilm(); });
    toggle.onclick = () => { playing = !playing; syncFilm(); };
    figure.querySelector('figcaption').append(toggle);
    const next = slide.querySelector('.belief-next');
    if (next) {
      next.hidden = false;
      next.append(controls.lastElementChild.querySelector('svg').cloneNode(true));
    }
    return stop;
  });
  const cursor = document.createElement('span');
  cursor.className = 'belief-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  track.append(cursor);
  const earlier = slides.map((slide, i) => {
    const text = slide.querySelector('.belief-new').textContent;
    const link = button('', 'Revisit belief ' + (i + 1) + '. ' + text);
    const index = document.createElement('span');
    index.textContent = number(i + 1);
    const copy = document.createElement('em');
    copy.textContent = text;
    link.append(index, copy);
    link.onclick = () => show(i, true);
    return link;
  });

  // Keep the old page in place just long enough to move its pieces. The real
  // video supplies the last frame, and only the incoming page is interactive.
  const travel = 'cubic-bezier(.45,0,.22,1)';
  const settle = 'cubic-bezier(.22,1,.36,1)';
  let finishMove = null;

  function measure(el) {
    const rect = el.getBoundingClientRect();
    const origin = section.getBoundingClientRect();
    return { y: rect.top - origin.top - section.clientTop };
  }

  // Measure words without wrapping them in spans, which would change kerning
  // and line breaks. Both versions of the sentence contain one text node.
  function words(el) {
    const node = el.firstChild;
    const origin = section.getBoundingClientRect();
    const range = document.createRange();
    const style = getComputedStyle(el);
    return [...node.data.matchAll(/\S+/g)].map(match => {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const r = range.getBoundingClientRect();
      return {
        text: match[0], x: r.left - origin.left, y: r.top + r.height / 2 - origin.top - section.clientTop,
        width: r.width, size: parseFloat(style.fontSize), color: style.color
      };
    });
  }

  // Keep the same line breaks at both sizes. Otherwise a word that wraps
  // differently in italics would pass straight through its neighbours.
  function fitHistory(slide) {
    if (!current) return;
    const sample = document.createElement('p');
    sample.className = 'belief-new';
    sample.setAttribute('aria-hidden', 'true');
    sample.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;top:0;left:0';
    sample.style.width = slide.querySelector('.belief-new').getBoundingClientRect().width + 'px';
    section.append(sample);
    for (const row of historyList.querySelectorAll('button')) {
      const copy = row.lastElementChild;
      sample.textContent = copy.textContent.replace(/\s+/g, ' ');
      const lines = [];
      let y;
      for (const word of words(sample)) {
        if (word.y !== y) lines.push([]);
        lines[lines.length - 1].push(word.text);
        y = word.y;
      }
      copy.textContent = lines.map(line => line.join(' ')).join('\n');
    }
    sample.remove();
  }

  // If the reader immediately reverses direction, pick up the moving words
  // where they are on screen instead of restarting at the end of the path.
  function inFlight(index) {
    const flight = section.querySelector('.belief-flight');
    if (!flight || Number(flight.dataset.index) !== index) return null;
    const origin = section.getBoundingClientRect();
    return [...flight.children].map(word => {
      const rect = word.getBoundingClientRect();
      return {
        text: word.textContent, x: rect.left - origin.left,
        y: rect.top + rect.height / 2 - origin.top - section.clientTop,
        width: rect.width, size: rect.height, color: getComputedStyle(word).color
      };
    });
  }

  function capture(previous, index, moving) {
    const forward = index > current;
    const source = forward ? previous.querySelector('.belief-new') : earlier[index].lastElementChild;
    return {
      forward, previous, page: measure(previous.querySelector('.belief-thought')),
      words: moving || words(source),
      source: measure(source), readable: !!moving || Number(getComputedStyle(source).opacity) > .35,
      rows: new Map([...historyList.querySelectorAll('button')].map(row => [row, measure(row)]))
    };
  }

  function rearrange(before, slide, oldIndex) {
    const { previous, forward, rows } = before;
    const direction = forward ? 1 : -1;
    const narrow = matchMedia('(max-width: 700px)').matches;
    const large = (forward ? previous : slide).querySelector('.belief-new');
    const small = earlier[forward ? oldIndex : current].lastElementChild;
    const destination = forward ? small : large;
    const end = measure(destination);
    const animations = [];
    const run = (el, frames, duration, delay = 0, easing = settle) => {
      const animation = el.animate(frames, { duration, delay, easing, fill: 'both' });
      animations.push(animation);
    };
    const enter = (el, from, duration, delay) => run(el,
      [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], duration, delay);
    const leave = (el, to, duration) => run(el,
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: to }], duration, 0, 'ease-out');

    previous.inert = true;
    previous.classList.add('departing');
    previous.style.top = before.page.y + 'px';
    previous.hidden = false;

    // Match each word to its new baseline. Long sentences can change their
    // line breaks on the way from the display face to the smaller italic.
    const carry = !narrow && before.readable && Math.abs(end.y - before.source.y) < innerHeight * 1.15;
    const flight = document.createElement('div');
    if (carry) {
      const targets = words(destination);
      flight.className = 'belief-flight';
      flight.dataset.index = forward ? oldIndex : current;
      flight.setAttribute('aria-hidden', 'true');
      targets.forEach((to, i) => {
        const from = before.words[i];
        const full = forward ? from : to;
        const word = document.createElement('span');
        word.textContent = full.text;
        word.style.fontSize = full.size + 'px';
        flight.append(word);
        const at = (box, compact) => ({
          transform: 'translate(' + box.x + 'px,' + box.y + 'px) scale(' +
            (box.width / full.width) + ',' + (box.size / full.size) + ') skewX(' + (compact ? -10 : 0) + 'deg)',
          color: box.color
        });
        run(word, [at(from, !forward), at(to, forward)], 700, 0, travel);
      });
      section.append(flight);
      run(flight, [{opacity: 1}, {opacity: 0}], 80, 655, 'linear');
      run(destination, [{opacity: 0}, {opacity: 1}], 80, 655, 'linear');
      if (forward) run(large, [{opacity: 0}, {opacity: 0}], 735);
    }

    // The film recedes sideways while the next one comes into focus. The
    // heading and prose follow separately, leaving room for the moving line.
    const shift = narrow ? 'translateY' : 'translateX';
    leave(previous.querySelector('figure'), shift + '(' + (-direction * 24) + 'px) scale(.96)', 245);
    enter(slide.querySelector('figure'), shift + '(' + (direction * 28) + 'px) scale(.96)', 520, 180);
    for (const el of previous.querySelectorAll('h3, .belief-old, .belief-story > *')) {
      leave(el, 'translateY(' + (-direction * 15) + 'px)', 155);
    }
    if (!forward || !carry) {
      const outgoing = previous.querySelector('.belief-new');
      run(outgoing, [{opacity: getComputedStyle(outgoing).opacity}, {opacity: 0}], 145);
    }
    const delay = carry ? (narrow ? 480 : 230) : 110;
    for (const el of slide.querySelectorAll('h3, .belief-old')) {
      enter(el, 'translateY(' + (direction * 19) + 'px)', 435, delay);
    }
    if ((!carry || forward) && (seen.has(slide) || !slide.querySelector('.belief-old'))) {
      enter(slide.querySelector('.belief-new'), 'translateY(14px)', 460, delay + 70);
    }
    slide.querySelectorAll('.belief-story > *').forEach((el, i) =>
      enter(el, 'translateY(' + (direction * 18) + 'px)', 420, delay + 70 + i * 35));

    // Existing entries keep their identity as the list makes or closes a gap.
    if (!rows.size) enter(heading, 'translateY(-8px)', 300, 505);
    else if (carry && !narrow) {
      run(heading, [{opacity: 1}, {opacity: 0, offset: .25}, {opacity: 0, offset: .72}, {opacity: 1}], 700, 0, 'linear');
    }
    if (narrow && current) {
      run(earlier[current - 1], [{borderColor: 'transparent'}, {borderColor: 'var(--rule)'}], 220, 540);
    }
    for (const row of historyList.querySelectorAll('button')) {
      const start = rows.get(row);
      const next = measure(row);
      if (start && Math.abs(start.y - next.y) < 220) {
        run(row, [{ transform: 'translateY(' + (start.y - next.y) + 'px)' }, { transform: 'none' }], 580, 0, travel);
      } else if (carry && row.contains(destination)) {
        enter(row.firstElementChild, 'translateY(-4px)', 220, 490);
      } else {
        enter(row, 'translateY(12px)', 380, 230);
      }
    }

    const finish = () => {
      if (finishMove !== finish) return;
      finishMove = null;
      previous.hidden = true;
      previous.getAnimations({subtree: true}).forEach(a => a.cancel());
      previous.inert = false;
      previous.classList.remove('departing');
      previous.style.removeProperty('top');
      flight.remove();
      animations.forEach(a => a.cancel());
    };
    finishMove = finish;
    Promise.allSettled(animations.map(a => a.finished)).then(finish);
  }

  function show(index, returnToTop = false, initial = false) {
    if (!slides[index] || (!initial && index === current)) return;
    const moving = finishMove && index < current ? inFlight(index) : null;
    finishMove?.();
    const oldIndex = current;
    const previous = slides[current];
    const before = !initial && !reduced.matches && previous.animate ? capture(previous, index, moving) : null;
    const moveFocus = returnToTop || previous.contains(document.activeElement);
    const top = section.getBoundingClientRect().top;
    thoughtObserver.disconnect();
    filmObserver.disconnect();
    previous.querySelector('video').pause();
    previous.getAnimations({subtree: true}).forEach(a => before ? a.pause() : a.cancel());
    visible = false;
    current = index;
    const slide = slides[index];
    slides.forEach((item, i) => {
      item.hidden = i !== index;
      stops[i].classList.toggle('passed', i < index);
      if (i === index) stops[i].setAttribute('aria-current', 'step');
      else stops[i].removeAttribute('aria-current');
    });
    historyList.hidden = index === 0;
    historyList.replaceChildren(heading, ...earlier.slice(0, index).reverse());
    slide.querySelector('.belief-side').append(historyList);
    fitHistory(slide);
    track.style.setProperty('--progress', index / (slides.length - 1));
    cursor.style.transform = 'translateX(' + (index * 100) + '%)';
    controls.querySelector('.beliefs-count').textContent = number(index + 1) + ' / ' + number(slides.length);
    controls.querySelector('[data-step="-1"]').setAttribute('aria-disabled', index === 0);
    controls.querySelector('[data-step="1"]').setAttribute('aria-disabled', index === slides.length - 1);
    // A sentence selected from the history is already legible. Keep it so
    // even when the reader originally jumped past that chapter.
    if (before && !before.forward) seen.add(slide);
    slide.classList.toggle('waiting', !seen.has(slide) && !reduced.matches);
    if (seen.has(slide)) ink(slide);
    if (reduced.matches) reveal();
    thoughtObserver.observe(slide.querySelector('.belief-new'));
    filmObserver.observe(slide.querySelector('video'));
    syncFilm();
    if (!initial) {
      const url = new URL(location.href);
      url.searchParams.set('belief', slide.dataset.topic.toLowerCase());
      url.hash = 'beliefs';
      history.replaceState(history.state, '', url);
      status.textContent = 'Belief ' + (index + 1) + ' of ' + slides.length + '. ' + slide.querySelector('h3').textContent;
      if (moveFocus) stops[index].focus({preventScroll: true});
      const belowFold = slide.querySelector('.belief-new').getBoundingClientRect().bottom > innerHeight;
      if (top < 0 || belowFold || (returnToTop && top > innerHeight * .35)) section.scrollIntoView({block: 'start'});
      if (before) rearrange(before, slide, oldIndex);
    }
  }

  section.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (step) show(current + Number(step.dataset.step), step.classList.contains('belief-next'));
  });
  section.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (!Number.isInteger(target)) return;
    event.preventDefault();
    const onTrack = track.contains(document.activeElement);
    show(target);
    if (onTrack) stops[current].focus({preventScroll: true});
  });
  let start;
  section.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  section.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, {passive: true});

  document.addEventListener('visibilitychange', syncFilm);
  reduced.addEventListener('change', () => {
    finishMove?.();
    playing = !reduced.matches;
    if (reduced.matches) {
      slides[current].getAnimations({subtree: true}).forEach(a => a.cancel());
      reveal();
    }
    syncFilm();
  });
  controls.hidden = track.hidden = section.querySelector('.belief-help').hidden = false;
  section.classList.add('is-ready');
  const topic = new URLSearchParams(location.search).get('belief');
  const requested = slides.findIndex(slide => slide.dataset.topic.toLowerCase() === topic);
  show(Math.max(0, requested), false, true);
  // Refit after font swaps, zoom or a change of column width, without replaying the edit.
  const refit = () => {
    fitHistory(slides[current]);
    if (seen.has(slides[current])) ink(slides[current]);
  };
  let width = section.clientWidth;
  new ResizeObserver(() => {
    if (width === section.clientWidth) return;
    finishMove?.();
    width = section.clientWidth;
    refit();
  }).observe(section);
  document.fonts.ready.then(() => {
    fitHistory(slides[current]);
    // A late font can change the line breaks even if the column width is unchanged.
    const old = slides[current].querySelector('.belief-old');
    if (!old || !seen.has(slides[current])) return;
    const lines = [...old.querySelector('s').getClientRects()];
    const marks = old.querySelectorAll('svg');
    if (lines.length !== marks.length || lines.some((r, i) => Math.abs(r.width + 9 - marks[i].clientWidth) > 1)) refit();
  });
})();
