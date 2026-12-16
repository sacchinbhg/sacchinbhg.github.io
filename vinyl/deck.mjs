import * as THREE from '../vendor/three/three.module.js';

const TAU = Math.PI * 2;
const RECORD_R = 1.95, LABEL_R = .62;
const PIVOT = new THREE.Vector2(2.42, -1.55), ARM = 2.95;

function seconds(t) { const [m, s] = t.split(':').map(Number); return m * 60 + s; }

// Vinyl face as a texture: concentric grooves, with blank bands between tracks
// placed where the real track lengths put them, and the centre label.
function discTexture(record) {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), m = n / 2, scale = m / RECORD_R;
  g.fillStyle = '#1c1c20'; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill();
  const lengths = record.tracks.map(([, t]) => seconds(t)), total = lengths.reduce((a, b) => a + b, 0);
  const outer = 1.86 * scale, inner = (LABEL_R + .14) * scale;
  const gaps = new Set(); let acc = 0;
  lengths.slice(0, -1).forEach(l => { acc += l; gaps.add(Math.round(outer - (outer - inner) * acc / total)); });
  for (let r = outer; r > inner; r -= 1.6) {
    const nearGap = [...gaps].some(gr => Math.abs(gr - r) < 3.2);
    g.strokeStyle = nearGap ? '#08080a' : (Math.floor(r) % 3 ? '#5a5a62' : '#3a3a40');
    g.lineWidth = nearGap ? 2.4 : 1; g.beginPath(); g.arc(m, m, r, 0, TAU); g.stroke();
  }
  g.strokeStyle = '#55555b'; g.lineWidth = 3; g.beginPath(); g.arc(m, m, outer + 4, 0, TAU); g.stroke();
  // label
  const col = record.label_colors, lr = LABEL_R * scale;
  g.fillStyle = col.paper; g.beginPath(); g.arc(m, m, lr, 0, TAU); g.fill();
  g.strokeStyle = col.ring; g.lineWidth = lr * .07; g.beginPath(); g.arc(m, m, lr * .86, 0, TAU); g.stroke();
  g.fillStyle = col.ink; g.textAlign = 'center';
  g.font = `600 ${lr * .26}px Georgia, serif`; g.fillText(record.title.toUpperCase(), m, m - lr * .42, lr * 1.32);
  g.font = `500 ${lr * .17}px Georgia, serif`; g.fillText(record.artist, m, m + lr * .58, lr * 1.2);
  // an off-centre mark so the spin reads in type
  g.fillStyle = col.ring; g.beginPath(); g.arc(m + lr * .55, m, lr * .1, 0, TAU); g.fill();
  g.fillStyle = '#0b0b0c'; g.beginPath(); g.arc(m, m, lr * .07, 0, TAU); g.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// Fixed light on the vinyl: two soft wedges that stay put while the disc turns.
function sheenTexture() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), m = n / 2;
  for (const base of [-.6, Math.PI - .6]) {
    const grad = g.createConicGradient(base, m, m);
    grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(.035, 'rgba(255,255,255,.55)'); grad.addColorStop(.075, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(m, m, m, 0, TAU); g.arc(m, m, m * .34, 0, TAU, true); g.fill('evenodd');
  }
  const tex = new THREE.CanvasTexture(c); return tex;
}

// Angle of the tonearm that puts the stylus `r` from the spindle.
function armAngleFor(r) {
  let lo = Math.PI / 2, hi = Math.atan2(-PIVOT.y, -PIVOT.x);
  for (let i = 0; i < 40; i++) {
    const a = (lo + hi) / 2, x = PIVOT.x + Math.cos(a) * ARM, z = PIVOT.y + Math.sin(a) * ARM;
    if (Math.hypot(x, z) > r) lo = a; else hi = a;
  }
  return (lo + hi) / 2;
}

export function createDeck() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#07080a');
  scene.add(new THREE.HemisphereLight('#f3e6cf', '#2a2018', 2.1));
  const key = new THREE.DirectionalLight('#fff1d8', 2.6); key.position.set(-5, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight('#9fb6d8', 1.1); rim.position.set(6, 3, -5); scene.add(rim);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: .7, ...o});
  const deck = new THREE.Group(); scene.add(deck);

  // plinth, walnut with a pale top plate
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.2, .62, 4.9), mat('#6e4328', {roughness: .55}));
  plinth.position.y = -.31; deck.add(plinth);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(6.0, .04, 4.7), mat('#8a5a36', {roughness: .5}));
  plate.position.y = .02; deck.add(plate);
  for (const [x, z] of [[-2.7, -2.1], [2.7, -2.1], [-2.7, 2.1], [2.7, 2.1]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.26, .3, .22, 20), mat('#1a1a1a'));
    foot.position.set(x, -.72, z); deck.add(foot);
  }

  // platter with a strobe ring of dots along its edge
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .2, 96), mat('#a8a8a4', {metalness: .8, roughness: .32}));
  platter.position.y = .14; deck.add(platter);
  const strobe = new THREE.Group(); strobe.position.y = .14; deck.add(strobe);
  const dotGeo = new THREE.BoxGeometry(.07, .12, .05), dotMat = mat('#e8e8e2', {metalness: .6, roughness: .25});
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU, d = new THREE.Mesh(dotGeo, dotMat);
    d.position.set(Math.cos(a) * 2.115, 0, Math.sin(a) * 2.115); d.rotation.y = -a; strobe.add(d);
  }
  const strobeLamp = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshBasicMaterial({color: '#ff5a3c'}));
  strobeLamp.position.set(-2.55, .1, 2.0); deck.add(strobeLamp);

  // the record (swappable), its spindle and a fixed sheen
  const recordHolder = new THREE.Group(); recordHolder.position.y = .255; deck.add(recordHolder);
  const discGeo = new THREE.CircleGeometry(RECORD_R, 160); discGeo.rotateX(-Math.PI / 2);
  const edgeGeo = new THREE.CylinderGeometry(RECORD_R, RECORD_R, .03, 160, 1, true);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .32, 16), mat('#d8d8d4', {metalness: .9, roughness: .2}));
  spindle.position.y = .3; deck.add(spindle);
  const sheen = new THREE.Mesh(new THREE.CircleGeometry(1.9, 96).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({map: sheenTexture(), transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending}));
  sheen.position.y = .275; deck.add(sheen);

  // Share geometry across the collection and release each outgoing label.
  function removeDisc(group) {
    recordHolder.remove(group);
    for (const {material} of group.children) {
      material.map?.dispose();
      material.dispose();
    }
  }

  function makeDisc(record) {
    const group = new THREE.Group();
    const face = new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({map: discTexture(record), roughness: .38, metalness: .15}));
    face.position.y = .016; group.add(face);
    const edge = new THREE.Mesh(edgeGeo, mat('#151517', {roughness: .3})); group.add(edge);
    return group;
  }

  // tonearm: base, counterweight, tube and headshell, pivoting about the base
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, .3, 32), mat('#c9c9c4', {metalness: .85, roughness: .25}));
  armBase.position.set(PIVOT.x, .19, PIVOT.y); deck.add(armBase);
  const arm = new THREE.Group(); arm.position.set(PIVOT.x, .52, PIVOT.y); deck.add(arm);
  const lift = new THREE.Group(); arm.add(lift);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, ARM, 16).rotateZ(Math.PI / 2), mat('#e1e1dc', {metalness: .9, roughness: .18}));
  tube.position.x = ARM / 2 - .1; lift.add(tube);
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .38, 24).rotateZ(Math.PI / 2), mat('#3a3a3a', {metalness: .6, roughness: .35}));
  weight.position.x = -.55; lift.add(weight);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.42, .08, .22), mat('#202020', {roughness: .4}));
  head.position.set(ARM + .05, -.12, 0); lift.add(head);
  const fingerLift = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, .22), mat('#e1e1dc', {metalness: .8}));
  fingerLift.position.set(ARM + .2, -.08, .14); lift.add(fingerLift);
  const rest = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .4, 12), mat('#c9c9c4', {metalness: .8}));
  rest.position.set(PIVOT.x + .05, .2, PIVOT.y + ARM - .25); deck.add(rest);
  // the tube runs along local +x; orient so angle a points along (cos a, sin a) in x/z
  const setArm = a => { arm.rotation.y = -a; };

  const REST = Math.PI / 2 + .02, OUTER = armAngleFor(1.84), INNER = armAngleFor(.86);
  let current = null, armAngle = REST, armLift = .25, spin = 0, playing = false, playhead = 0, total = 1;
  const tweens = [];
  const tween = (dur, fn, done) => tweens.push({t: 0, dur, fn, done});

  function load(record, animate) {
    // Finish an interrupted swap before another arrow press starts the next.
    for (const tw of tweens.splice(0)) { tw.fn(1); tw.done?.(); }
    const next = makeDisc(record);
    total = record.tracks.reduce((s, [, t]) => s + seconds(t), 0);
    playhead = 0;
    if (!animate || !current) {
      if (current) removeDisc(current);
      current = next; recordHolder.add(next); return;
    }
    const old = current; current = next;
    next.position.set(-7.5, .9, 0); recordHolder.add(next);
    tween(.55, k => { old.position.set(k * 7.5, Math.sin(k * Math.PI) * .9, 0); }, () => removeDisc(old));
    tween(.75, k => { const e = 1 - Math.pow(1 - k, 3); next.position.set(-7.5 * (1 - e), .9 * (1 - e), 0); });
  }

  function update(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i]; tw.t = Math.min(1, tw.t + dt / tw.dur); tw.fn(tw.t);
      if (tw.t >= 1) { tweens.splice(i, 1); tw.done && tw.done(); }
    }
    const settling = tweens.length > 0;
    if (playing && !settling) playhead = (playhead + dt) % total;
    const target = playing && !settling ? OUTER + (INNER - OUTER) * (playhead / total) : REST;
    armAngle += (target - armAngle) * Math.min(1, dt * 3.2);
    const onRecord = Math.abs(target - armAngle) < .01 && playing && !settling;
    armLift += ((onRecord ? 0 : .22) - armLift) * Math.min(1, dt * 4);
    setArm(armAngle); lift.position.y = armLift;
    const want = playing ? TAU * (100 / 3) / 60 : 0;
    deck.userData.speed = (deck.userData.speed || 0) + (want - (deck.userData.speed || 0)) * Math.min(1, dt * 1.8);
    spin += deck.userData.speed * dt;
    if (current) current.rotation.y = -spin;
    platter.rotation.y = strobe.rotation.y = -spin;
    strobeLamp.visible = playing;
  }

  return {
    scene, deck, load, update,
    setPlaying(v) { playing = v; },
    get playing() { return playing; },
    progress: () => playhead / total
  };
}
