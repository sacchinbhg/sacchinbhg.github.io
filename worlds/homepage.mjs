import * as THREE from '../vendor/three/three.module.js';
import {AsciiPass} from '../aquarium/ascii-pass.mjs';
import {makeAquarium} from '../aquarium/aquarium.mjs';
import {disposeTree} from '../aquarium/creatures.mjs';
import {drawWorld, visitWorld, worlds} from './catalog.mjs';
import {makeDiorama} from './diorama.mjs';

export function startHomepage() {
  const get = id => document.getElementById(id);
  const stage = get('aquarium'), canvas = get('study-canvas'), profile = get('study-profile');
  const status = get('study-status'), motion = get('motion'), next = get('new-scene');
  const caption = get('study-caption'), picker = get('worlds'), list = get('world-list');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  // Earlier seeded previews always opened the aquarium.
  let pinned = worlds.find(w => w.id === params.get('theme')) ??
    (!params.has('theme') && params.has('seed') ? worlds[0] : null);
  const storageKey = 'small-infinities-worlds-v1';
  let trail = [];
  try { trail = JSON.parse(sessionStorage.getItem(storageKey)); } catch { /* Storage is optional. */ }
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  const pass = new AsciiPass(renderer), camera = new THREE.PerspectiveCamera(42, 1, .1, 65);
  let artwork, theme, generation = 0, paused = preference.matches || params.get('paused') === '1';
  let time = 0, last = 0, lastPaint = 0, accumulator = 0, raf = 0, lost = false;
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0, pointer;

  function select(chosen) {
    theme = chosen ?? pinned;
    if (!theme) {
      const choice = drawWorld(trail);
      trail = choice.trail;
      theme = worlds.find(w => w.id === choice.id);
    } else if (chosen && pinned) {
      pinned = chosen;
      const url = new URL(location.href);
      url.searchParams.set('theme', chosen.id);
      history.replaceState(history.state, '', url);
    } else if (chosen) {
      trail = visitWorld(trail, chosen.id);
    }
    if (!pinned) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(trail)); } catch { /* Continue in memory. */ }
    }
    const seed = pinned && (!generation || chosen) ? Number(params.get('seed') || 82) >>> 0 : Math.floor(Math.random() * 2 ** 32);
    if (artwork) disposeTree(artwork.scene);
    const options = {seed, generation, pixelRatio: renderer.getPixelRatio()};
    artwork = theme.id === 'aquarium' ? makeAquarium(options) : makeDiorama(theme.id, options);
    pass.uniforms.landscapeInk.value = theme.id === 'aquarium' ? 0 : 1;
    if (theme.id === 'aquarium') pass.uniforms.paperTint.value.set(.018, .034, .043);
    else {
      const tone = artwork.scene.fog.color.clone().convertLinearToSRGB().multiplyScalar(.24);
      pass.uniforms.paperTint.value.set(tone.r, tone.g, tone.b);
    }
    generation++;
    time = last = accumulator = 0;
    yaw = pitch = targetYaw = targetPitch = 0;
    canvas.dataset.generation = String(generation);
    canvas.dataset.seed = String(seed);
    stage.dataset.theme = theme.id;
    caption.textContent = theme.name;
    caption.setAttribute('aria-label', theme.name + '. Choose a world');
    caption.disabled = false;
    for (const button of list.children) {
      if (button.value === theme.id) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    stage.setAttribute('aria-label', theme.name + '. ' + theme.description + ' Drag or use arrow keys to look around. Home resets the view.');
    status.textContent = theme.name + '. ' + theme.description;
    next.textContent = pinned ? 'Reshuffle' : 'New world';
    resize();
  }

  function resize() {
    if (!artwork || lost) return;
    const rect = stage.getBoundingClientRect(), box = profile.getBoundingClientRect();
    const w = Math.max(1, rect.width), h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    pass.resize(w, h);
    pass.uniforms.quietArea.value.set((box.x + box.width / 2 - rect.x) / w, 1 - (box.y + box.height / 2 - rect.y) / h,
      (box.width / 2 + 36) / w, (box.height / 2 + 18) / h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    artwork.resize(w, h);
    draw();
    schedule();
  }

  function draw() {
    camera.position.set(Math.sin(yaw) * 16.5, 1.35 + pitch * 6, Math.cos(yaw) * 16.5);
    camera.lookAt(0, -.2, 0);
    artwork.update(time);
    pass.uniforms.reveal.value = paused || preference.matches ? 1 : Math.min(1, .25 + time / 1.6);
    const begin = performance.now();
    pass.render(artwork.scene, camera);
    canvas.dataset.state = 'ready';
    canvas.dataset.mode = 'ascii';
    canvas.dataset.time = time.toFixed(2);
    canvas.dataset.paused = String(paused);
    canvas.dataset.view = yaw.toFixed(2) + ',' + pitch.toFixed(2);
    canvas.dataset.renderMs = (performance.now() - begin).toFixed(1);
    canvas.dataset.geometries = String(renderer.info.memory.geometries);
    canvas.dataset.textures = String(renderer.info.memory.textures);
  }

  function schedule() {
    if (!raf && !lost && !document.hidden && !picker.open) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (document.hidden || lost) { last = 0; return; }
    const delta = last ? Math.min((now - last) / 1000, .07) : 0;
    last = now;
    if (!paused) {
      time += delta;
      if (artwork.step) {
        accumulator += delta;
        while (accumulator >= 1 / 60) { artwork.step(1 / 60); accumulator -= 1 / 60; }
      }
    }
    const blend = preference.matches ? 1 : 1 - Math.exp(-delta * 12);
    yaw += (targetYaw - yaw) * blend;
    pitch += (targetPitch - pitch) * blend;
    const moving = !paused || Math.abs(yaw - targetYaw) + Math.abs(pitch - targetPitch) > .0005;
    if (!moving || now - lastPaint >= 1000 / 30) { draw(); lastPaint = now; }
    if (moving) schedule(); else last = 0;
  }
  function setPaused(value) {
    paused = value;
    motion.textContent = paused ? 'Resume' : 'Pause';
    status.textContent = theme.name + (paused ? ' is paused.' : ' is moving.');
    last = 0;
    draw(); schedule();
  }

  motion.addEventListener('click', () => setPaused(!paused));
  next.addEventListener('click', () => select());
  for (const world of [...worlds].sort((a,b) => a.name.localeCompare(b.name,'en'))) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = world.id;
    button.textContent = world.name;
    button.addEventListener('click', () => {
      picker.close();
      if (theme !== world) select(world);
    });
    list.append(button);
  }
  caption.addEventListener('click', () => {
    cancelAnimationFrame(raf); raf = last = 0;
    picker.showModal();
    list.querySelector('[aria-current]').scrollIntoView({block:'nearest'});
  });
  picker.addEventListener('click', event => {
    if (event.target !== picker) return;
    const {left,right,top,bottom} = picker.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) picker.close();
  });
  picker.addEventListener('close', schedule);
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    pointer = {id: e.pointerId, x: e.clientX, y: e.clientY, yaw: targetYaw, pitch: targetPitch};
    stage.setPointerCapture(e.pointerId); stage.focus({preventScroll: true});
  });
  stage.addEventListener('pointermove', e => {
    if (pointer?.id !== e.pointerId) return;
    targetYaw = THREE.MathUtils.clamp(pointer.yaw + (pointer.x - e.clientX) * .003, -.62, .62);
    targetPitch = THREE.MathUtils.clamp(pointer.pitch + (e.clientY - pointer.y) * .002, -.24, .40);
    schedule();
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(event, () => { pointer = null; });
  stage.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' '].includes(e.key)) return;
    e.preventDefault();
    if (e.key === ' ') return setPaused(!paused);
    if (e.key === 'Home') targetYaw = targetPitch = 0;
    if (e.key === 'ArrowLeft') targetYaw = Math.max(-.62, targetYaw - .12);
    if (e.key === 'ArrowRight') targetYaw = Math.min(.62, targetYaw + .12);
    if (e.key === 'ArrowUp') targetPitch = Math.min(.40, targetPitch + .10);
    if (e.key === 'ArrowDown') targetPitch = Math.max(-.24, targetPitch - .10);
    yaw = targetYaw; pitch = targetPitch; draw(); schedule();
  });
  preference.addEventListener('change', e => { if (e.matches) setPaused(true); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = last = 0; } else schedule();
  });
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0;
    if (picker.open) picker.close();
    caption.disabled = true;
    get('fallback').hidden = false; document.querySelector('.study-controls').hidden = true;
    stage.dataset.state = 'fallback';
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  select();
  const observer = new ResizeObserver(resize);
  observer.observe(stage); observer.observe(profile);
  get('loading').hidden = true;
  motion.textContent = paused ? 'Resume' : 'Pause';
  stage.dataset.state = 'ready';
}
