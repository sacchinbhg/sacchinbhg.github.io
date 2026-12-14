import * as THREE from '../vendor/three/three.module.js';
import {AsciiPass} from '../aquarium/ascii-pass.mjs';
import {createDeck} from './deck.mjs';
import {records} from './records.mjs';
import {printCover} from './covers.mjs';

const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('#deck'), canvas = $('#deck-canvas'), now = $('#now');
const crate = $('#crate'), needle = $('#needle'), status = $('#status');
const seconds = t => { const [m, s] = t.split(':').map(Number); return m * 60 + s; };
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// The crate: one sleeve per record, each printed as type.
records.forEach((r, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" data-id="${r.id}"><canvas aria-hidden="true"></canvas><span class="sleeve-title">${r.title}</span><span class="sleeve-artist">${r.artist}, ${r.year}</span></button>`;
  li.querySelector('button').addEventListener('click', () => choose(i, true));
  crate.append(li);
});
const sleeves = [...crate.querySelectorAll('canvas')];
const paintSleeves = (t = 0) => sleeves.forEach((c, i) => printCover(c, records[i].art, 34, t));

let index = Math.max(0, records.findIndex(r => '#' + r.id === location.hash));

function fill(r) {
  $('#title').textContent = r.title;
  $('#artist').textContent = r.artist;
  const runtime = r.tracks.reduce((s, [, t]) => s + seconds(t), 0);
  $('#meta').textContent = `${r.year} · ${r.label} · ${r.rpm} rpm · ${r.tracks.length} tracks · ${clock(runtime)}`;
  $('#lede').textContent = r.lede;
  $('#notes-title').textContent = r.title;
  $('#notes-artist').textContent = `${r.artist}, ${r.year}`;
  $('#art-note').textContent = r.artNote;
  $('#facts').innerHTML = r.facts.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('');
  $('#tracks').innerHTML = r.tracks.map(([n, t]) => `<li><span>${n}</span><span>${t}</span></li>`).join('') +
    `<li class="total"><span>Total</span><span>${clock(runtime)}</span></li>`;
  crate.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === r.id)));
  document.title = `${r.title} — Records — Sacchin Sundar`;
}

// Deck, rendered through the homepage's ASCII pass.
let renderer, pass, camera, deck, raf = 0, last = 0, born = 0, ok = true;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
  pass = new AsciiPass(renderer);
  camera = new THREE.PerspectiveCamera(34, 1, .1, 60);
  deck = createDeck();
} catch (e) { ok = false; stage.classList.add('is-flat'); }

function frameCamera(w, h) {
  const wide = w / h > 1.15 && w > 820;
  camera.aspect = w / h;
  camera.fov = wide ? 30 : 36;
  // Frame the deck on its own, then slide the projection so it sits right of the type.
  const dist = wide ? 14 : 11.2;
  camera.position.set(-.4, dist * .8, dist * .6);
  camera.lookAt(.15, -.35, .05);
  if (wide) camera.setViewOffset(w, h, -w * .2, h * .02, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}

function resize() {
  if (!ok) return;
  const rect = canvas.getBoundingClientRect(), w = Math.max(1, rect.width), h = Math.max(1, rect.height);
  renderer.setSize(w, h, false); pass.resize(w, h); frameCamera(w, h);
  const box = now.getBoundingClientRect();
  const overlay = box.top < rect.bottom - 40;
  if (overlay) pass.uniforms.quietArea.value.set((box.x + box.width / 2 - rect.x) / w, 1 - (box.y + box.height / 2 - rect.y) / h,
    (box.width / 2 + 40) / w, (box.height / 2 + 30) / h);
  else pass.uniforms.quietArea.value.set(-2, -2, .01, .01);
  draw(0);
}

function draw(dt) {
  if (!ok) return;
  deck.update(dt);
  const age = (performance.now() - born) / 1000;
  pass.uniforms.reveal.value = still.matches ? 1 : Math.min(1, .2 + age / 1.4);
  pass.render(deck.scene, camera);
}

let coverClock = 0, coverTick = 0;
function frame(t) {
  raf = 0;
  const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t;
  draw(dt);
  coverClock += dt; coverTick += dt;
  if (coverTick > .12) { coverTick = 0; paintSleeves(coverClock); printCover($('#art'), records[index].art, 64, coverClock); }
  schedule();
}
function schedule() { if (!raf && !document.hidden && !still.matches) raf = requestAnimationFrame(frame); }

function setPlaying(v) {
  if (ok) deck.setPlaying(v);
  needle.textContent = v ? 'Lift the needle' : 'Drop the needle';
  needle.setAttribute('aria-pressed', String(v));
  if (still.matches) draw(1);
}

function choose(i, user) {
  index = (i + records.length) % records.length;
  const r = records[index];
  now.classList.remove('is-in'); void now.offsetWidth;
  fill(r); now.classList.add('is-in');
  if (ok) deck.load(r, user && !still.matches);
  if (user) { history.replaceState(null, '', '#' + r.id); status.textContent = `Now on the deck: ${r.title} by ${r.artist}.`; }
  printCover($('#art'), r.art, 64, coverClock);
  if (still.matches) draw(1);
}

needle.addEventListener('click', () => setPlaying(!(ok && deck.playing)));
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') choose(index + 1, true);
  if (e.key === 'ArrowLeft') choose(index - 1, true);
});
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { last = 0; schedule(); });
still.addEventListener('change', () => { setPlaying(!still.matches); schedule(); });

born = performance.now();
choose(index, false);
paintSleeves();
setPlaying(!still.matches);
resize();
schedule();
