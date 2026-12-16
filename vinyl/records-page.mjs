import * as THREE from '../vendor/three/three.module.js';
import {AsciiPass} from '../aquarium/ascii-pass.mjs';
import {createDeck} from './deck.mjs?v=4';
import {records} from './records.mjs?v=5';
import {printCover} from './covers.mjs?v=4';

const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('#deck'), canvas = $('#deck-canvas'), now = $('#now'), art = $('#art');
const crate = $('#crate'), needle = $('#needle'), status = $('#status');
const preview = $('#preview'), player = $('#player'), previewLink = $('#preview-link');
const previewTitle = r => r.tracks[r.preview.track - 1][0];
const seconds = t => { const [m, s] = t.split(':').map(Number); return m * 60 + s; };
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const trackCount = r => r.tracks.length === 1 ? '1 track' : `${r.tracks.length} tracks`;
const duration = r => clock(r.tracks.reduce((s, [, t]) => s + seconds(t), 0));
const fromHash = () => records.findIndex(r => '#' + r.id === location.hash);
let index = Math.max(0, fromHash()), hovered = -1;

// Both layouts use one set of controls, so focus and selection survive a view change.
$('#count').textContent = records.length;
const buttons = records.map((r, i) => {
  const li = document.createElement('li'), button = document.createElement('button');
  button.type = 'button';
  button.dataset.id = r.id;
  if (r.preview) {
    button.title = `Preview “${previewTitle(r)}” on Deezer`;
    button.setAttribute('aria-description', button.title);
  }
  button.innerHTML = `<span class="jacket"><canvas aria-hidden="true"></canvas></span>
    <span class="sleeve-title">${r.title}</span><span class="sleeve-artist">${r.artist}</span>
    <span class="sleeve-year">${r.year ?? '—'}</span><span class="sleeve-tracks">${trackCount(r)}</span>
    <span class="sleeve-time">${duration(r)}</span>`;
  button.addEventListener('pointerenter', () => { hovered = i; });
  button.addEventListener('pointerleave', () => { hovered = -1; });
  button.addEventListener('click', () => {
    choose(i, true, true);
    $('#title').focus({preventScroll: true});
    // A long animated scroll from the bottom of the collection is disorienting.
    const top = !preview.hidden && preview.getBoundingClientRect().bottom + scrollY > innerHeight
      ? now.getBoundingClientRect().top + scrollY : 0;
    window.scrollTo({top, behavior: !still.matches && scrollY < innerHeight ? 'smooth' : 'instant'});
  });
  li.append(button); crate.append(li);
  return button;
});
const sleeves = buttons.map(b => b.querySelector('canvas'));
const views = document.querySelectorAll('.views button');
views.forEach(button => button.addEventListener('click', () => {
  crate.dataset.view = button.dataset.view;
  views.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
}));

function fill(r) {
  $('#title').textContent = r.title;
  $('#artist').textContent = r.artist;
  $('#meta').textContent = [r.year, r.label, r.edition, r.format, `${r.rpm} rpm`, trackCount(r), duration(r)]
    .filter(Boolean).join(' · ');
  $('#lede').textContent = r.lede;
  $('#notes-title').textContent = r.title;
  $('#notes-artist').textContent = [r.artist, r.year].filter(Boolean).join(', ');
  $('#art-note').textContent = r.artNote;
  $('#facts').innerHTML = r.facts.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('');
  $('#tracks').innerHTML = r.tracks.map(([n, t]) => `<li><span>${n}</span><span>${t}</span></li>`).join('') +
    (r.tracks.length > 1 ? `<li class="total"><span>Total</span><span>${duration(r)}</span></li>` : '');
  $('#track-note').textContent = r.trackNote || '';
  buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === index)));
  document.title = `${r.title} — Records — Sacchin Sundar`;
}

// Frame the entire deck inside the available canvas, independently of title length.
let renderer, pass, camera, deck, fallback;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
  pass = new AsciiPass(renderer);
  pass.uniforms.quietArea.value.set(-2, -2, .01, .01);
  pass.uniforms.paperTint.value.set(0, 0, 0);
  camera = new THREE.PerspectiveCamera(34, 1, .1, 60);
  deck = createDeck();
} catch {
  stage.classList.add('is-flat');
  fallback = document.createElement('canvas');
  fallback.className = 'flat-art';
  fallback.setAttribute('aria-hidden', 'true');
  canvas.replaceWith(fallback);
}

function resizeDeck() {
  if (!deck) return;
  const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
  renderer.setSize(w, h, false); pass.resize(w, h);
  camera.aspect = w / h;
  const dist = Math.max(10.2, 13 / camera.aspect);
  camera.position.set(-.5, dist * .8, dist * .6);
  camera.lookAt(0, -.45, .05);
  camera.updateProjectionMatrix();
  draw(0);
}

function draw(dt) {
  if (!deck) return;
  deck.update(dt);
  pass.render(deck.scene, camera);
}

// Paint every sleeve once at its display size. Only animate artwork in view.
let raf = 0, last = 0, coverClock = 0, coverTick = 0;
function paintSleeve(i) {
  const cols = crate.dataset.view === 'list' ? 24 : 42;
  printCover(sleeves[i], records[i].art, cols, coverClock);
}
function paintArt() { printCover(art, records[index].art, 64, coverClock); }

const visible = new Set();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  schedule();
});
const sizes = new ResizeObserver(entries => {
  for (const {target} of entries) {
    if (target === canvas) resizeDeck();
    else if (target === fallback) printCover(fallback, records[index].art, 64);
    else if (target === art) paintArt();
    else paintSleeve(sleeves.indexOf(target));
  }
});
for (const c of [fallback || canvas, art, ...sleeves]) {
  sizes.observe(c);
  if (c !== fallback) observer.observe(c);
}

function frame(t) {
  raf = 0;
  const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t;
  if (visible.has(canvas)) draw(dt);
  coverClock += dt; coverTick += dt;
  if (coverTick > .12) {
    coverTick = 0;
    if (visible.has(art)) paintArt();
    if (visible.has(sleeves[index])) paintSleeve(index);
    if (hovered !== index && visible.has(sleeves[hovered])) paintSleeve(hovered);
  }
  schedule();
}
function schedule() {
  if (!raf && visible.size && !document.hidden && !still.matches) raf = requestAnimationFrame(frame);
}

// A new selection always removes the previous player, including any pending load.
// Only a deliberate play action creates an embed. Deezer supplies and limits the clip.
function setPreview(requested) {
  const r = records[index];
  const open = requested && !!r.preview;
  player.replaceChildren();
  preview.hidden = !open;
  needle.hidden = !r.preview;
  needle.setAttribute('aria-expanded', String(open));
  needle.querySelector('span').textContent = open ? (deck ? 'Lift the needle' : 'Close preview') : 'Play preview';
  needle.title = open ? 'Stop preview' : r.preview ? `Preview “${previewTitle(r)}” on Deezer` : '';
  if (open) {
    const frame = document.createElement('iframe');
    frame.title = `Deezer preview of ${previewTitle(r)} by ${r.artist}`;
    frame.allow = 'autoplay; encrypted-media';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `https://widget.deezer.com/widget/dark/track/${r.preview.deezer}?autoplay=1`;
    previewLink.href = `https://www.deezer.com/track/${r.preview.deezer}`;
    previewLink.textContent = `Open “${previewTitle(r)}” on Deezer`;
    player.append(frame);
  }
  deck?.setPlaying(open);
  if (still.matches) draw(1);
}

function choose(i, user, play = false) {
  index = (i + records.length) % records.length;
  const r = records[index];
  now.classList.remove('is-in');
  fill(r);
  if (user) {
    history.replaceState(null, '', '#' + r.id);
    status.textContent = `Now on the deck: ${r.title} by ${r.artist}.`;
    void now.offsetWidth;
    now.classList.add('is-in');
  }
  deck?.load(r, user && !still.matches && visible.has(canvas));
  setPreview(play);
  if (fallback) printCover(fallback, r.art, 64);
  paintArt();
}

needle.addEventListener('click', () => {
  setPreview(preview.hidden);
  if (!preview.hidden) preview.scrollIntoView({block: 'nearest'});
});
$('#previous').addEventListener('click', () => choose(index - 1, true, !preview.hidden));
$('#next').addEventListener('click', () => choose(index + 1, true, !preview.hidden));
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
  if (e.key === 'Escape' && !preview.hidden) {
    setPreview(false);
    needle.focus({preventScroll: true});
    return;
  }
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!step) return;
  e.preventDefault();
  const focused = buttons.indexOf(e.target);
  choose((focused < 0 ? index : focused) + step, true);
  if (focused >= 0) buttons[index].focus();
});

// Page jumps keep the album's shareable URL intact.
document.querySelectorAll('a[href="#notes"], a[href="#collection"]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const target = link.classList.contains('return') ? buttons[index] : $(link.hash);
    target.focus({preventScroll: true});
    target.scrollIntoView({block: target === buttons[index] ? 'center' : 'start'});
  });
});
addEventListener('hashchange', () => {
  if (fromHash() >= 0) choose(fromHash(), false);
});
document.addEventListener('visibilitychange', () => { last = 0; schedule(); });
still.addEventListener('change', () => { if (still.matches) draw(1); schedule(); });
addEventListener('pagehide', () => setPreview(false));

choose(index, false);
