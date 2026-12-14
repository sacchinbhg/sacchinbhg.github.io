// Sleeve art, painted small and printed as coloured type, like the homepage worlds.
const RAMP = " .,:;~-+=*!ixoe%#&8@";

function paintGlobe(g, s, t) {
  g.fillStyle = '#050506'; g.fillRect(0, 0, s, s);
  const cx = s * .5, cy = s * .46, r = s * .3;
  // stand
  g.strokeStyle = '#6b5a2a'; g.lineWidth = s * .018;
  g.beginPath(); g.arc(cx, cy, r * 1.16, Math.PI * .62, Math.PI * 1.9); g.stroke();
  g.fillStyle = '#5a4a22'; g.fillRect(cx - s * .012, cy + r * 1.12, s * .024, s * .07);
  g.fillRect(cx - s * .1, cy + r * 1.12 + s * .065, s * .2, s * .022);
  // sphere
  const shade = g.createRadialGradient(cx - r * .38, cy - r * .42, r * .08, cx, cy, r * 1.02);
  shade.addColorStop(0, '#fff3b0'); shade.addColorStop(.35, '#f6c934'); shade.addColorStop(.8, '#b37b06'); shade.addColorStop(1, '#3d2a02');
  g.fillStyle = shade; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  // drifting continents, clipped to the sphere
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  g.fillStyle = 'rgba(120,70,0,.55)';
  const spin = t * .08;
  [[-.5, -.3, .32, .2], [-.15, .25, .22, .34], [.35, -.15, .28, .22], [.6, .35, .16, .14], [-.9, .1, .2, .3]].forEach(([u, v, w, h]) => {
    let x = ((u + spin + 1.5) % 2) - 1;
    const squash = Math.cos(x * Math.PI / 2);
    g.beginPath(); g.ellipse(cx + Math.sin(x * Math.PI / 2) * r, cy + v * r, w * r * squash, h * r, 0, 0, Math.PI * 2); g.fill();
  });
  g.strokeStyle = 'rgba(90,55,0,.5)'; g.lineWidth = s * .006;
  for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(cx, cy + k * r * .36, r * Math.sqrt(1 - (k * .36) ** 2), r * .06, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
}

function paintHouse(g, s, t) {
  const sky = g.createLinearGradient(0, 0, 0, s * .62);
  sky.addColorStop(0, '#2a3557'); sky.addColorStop(.55, '#c98aa0'); sky.addColorStop(1, '#f3c49a');
  g.fillStyle = sky; g.fillRect(0, 0, s, s * .62);
  g.fillStyle = '#fff1d0'; g.beginPath(); g.arc(s * .74, s * .2, s * .055, 0, Math.PI * 2); g.fill();
  // dunes and the house
  g.fillStyle = '#3b3346'; g.beginPath(); g.moveTo(0, s * .6); g.quadraticCurveTo(s * .3, s * .5, s * .62, s * .6); g.lineTo(0, s * .62); g.fill();
  g.fillStyle = '#2b2433'; g.fillRect(s * .18, s * .44, s * .22, s * .17);
  g.beginPath(); g.moveTo(s * .15, s * .45); g.lineTo(s * .29, s * .35); g.lineTo(s * .43, s * .45); g.fill();
  const lit = .75 + .25 * Math.sin(t * 1.7);
  g.fillStyle = `rgba(255,214,120,${lit})`; g.fillRect(s * .23, s * .49, s * .045, s * .045); g.fillRect(s * .32, s * .49, s * .045, s * .045);
  // water with a moving reflection
  const sea = g.createLinearGradient(0, s * .62, 0, s);
  sea.addColorStop(0, '#6f8fb8'); sea.addColorStop(1, '#16203a');
  g.fillStyle = sea; g.fillRect(0, s * .62, s, s * .38);
  for (let k = 0; k < 9; k++) {
    const y = s * (.65 + k * .04), w = s * (.05 + .02 * k), x = s * .74 + Math.sin(t * 1.3 + k) * s * .02 - w / 2;
    g.fillStyle = `rgba(255,236,200,${.6 - k * .055})`; g.fillRect(x, y, w, s * .012);
  }
}


// Midnight Cruisin': Tokyo at night through a moving lens, red panel at right.
function paintCity(g, s, t) {
  g.fillStyle = '#04050a'; g.fillRect(0, 0, s, s);
  const sky = g.createLinearGradient(0, 0, 0, s * .7);
  sky.addColorStop(0, '#0b1b4a'); sky.addColorStop(1, '#1c3a8a');
  g.fillStyle = sky; g.fillRect(s * .34, s * .12, s * .16, s * .62);
  g.fillStyle = '#050608';
  [[.0, .18, .34], [.5, .1, .2], [.28, .4, .1]].forEach(([x, y, w]) => g.fillRect(s * x, s * y, s * w, s));
  const streak = (x, y, col, len, amp) => {
    g.strokeStyle = col; g.lineWidth = s * .02; g.beginPath();
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, px = s * (x + u * len), py = s * (y + Math.sin(u * 9 + t * 1.6 + x * 20) * amp);
      k ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  };
  for (let i = 0; i < 14; i++) streak(.02 + (i % 3) * .09, .2 + i * .035, i % 2 ? '#3dff8a' : '#1fbf6a', .08, .01);
  for (let i = 0; i < 10; i++) streak(.5 + (i % 2) * .07, .16 + i * .045, '#4dff9a', .09, .012);
  for (let i = 0; i < 9; i++) streak(.2 + i * .035, .74 + (i % 3) * .03, i % 3 ? '#ffd27a' : '#ff4a3a', .14, .008);
  g.fillStyle = '#e0261f'; g.fillRect(s * .67, 0, s * .33, s * .7);
  g.fillStyle = '#0a0d1a'; g.fillRect(s * .72, s * .74, s * .22, s * .14);
  g.fillStyle = '#3dff8a'; g.fillRect(s * .75, s * .78, s * .05, s * .01); g.fillStyle = '#ffd27a'; g.fillRect(s * .82, s * .82, s * .07, s * .01);
  g.fillStyle = '#e0261f'; g.fillRect(0, s * .965, s, s * .012);
  g.fillStyle = '#f4f1ea'; g.fillRect(s * .06, s * .06, s * .5, s * .018);
}

// Jubilee: persimmons hung on strings in front of butter yellow.
function paintPersimmon(g, s, t) {
  g.fillStyle = '#f3e7c6'; g.fillRect(0, 0, s, s);
  // dress and figure, right of centre
  g.fillStyle = '#f2d77a'; g.beginPath(); g.ellipse(s * .6, s * 1.02, s * .34, s * .4, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c99a78'; g.beginPath(); g.ellipse(s * .6, s * .52, s * .09, s * .11, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#141010'; g.beginPath(); g.ellipse(s * .6, s * .45, s * .1, s * .07, 0, Math.PI, 0); g.fill();
  g.fillRect(s * .49, s * .45, s * .025, s * .22); g.fillRect(s * .685, s * .45, s * .025, s * .22);
  g.fillStyle = '#e8721c'; g.beginPath(); g.arc(s * .56, s * .5, s * .045, 0, Math.PI * 2); g.fill();
  // strings of fruit, swaying a little
  for (const [x, n, phase] of [[.12, 4, 0], [.28, 3, 1.3], [.86, 4, 2.1], [.94, 2, .7]]) {
    const sway = Math.sin(t * .9 + phase) * s * .006;
    g.strokeStyle = '#8a6a3a'; g.lineWidth = s * .004; g.beginPath(); g.moveTo(s * x, 0); g.lineTo(s * x + sway, s * (.14 + n * .17)); g.stroke();
    for (let k = 0; k < n; k++) {
      const y = s * (.14 + k * .17);
      g.fillStyle = '#e8721c'; g.beginPath(); g.ellipse(s * x + sway, y, s * .045, s * .04, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3a2a10'; g.fillRect(s * x + sway - s * .02, y - s * .045, s * .04, s * .012);
    }
  }
}

// Piss in the Wind: one bare tree, a red sky, black ground.
function paintTree(g, s, t) {
  const sky = g.createRadialGradient(s * .75, s * .2, s * .02, s * .6, s * .3, s * .75);
  sky.addColorStop(0, '#ff8a8a'); sky.addColorStop(.35, '#e2352f'); sky.addColorStop(.75, '#5a0b09'); sky.addColorStop(1, '#0a0202');
  g.fillStyle = sky; g.fillRect(0, 0, s, s * .62);
  g.fillStyle = '#c0281e'; g.fillRect(0, s * .6, s, s * .08);
  g.fillStyle = '#050203'; g.fillRect(0, s * .67, s, s * .33);
  g.strokeStyle = '#2a0807'; g.lineWidth = s * .006;
  for (const x of [.06, .2]) { g.beginPath(); g.moveTo(s * x, s * .6); g.lineTo(s * x, s * .44); g.stroke(); g.beginPath(); g.moveTo(s * (x - .03), s * .46); g.lineTo(s * (x + .03), s * .46); g.stroke(); }
  g.beginPath(); g.moveTo(0, s * .47); g.quadraticCurveTo(s * .13, s * .5, s * .27, s * .47); g.stroke();
  const wind = Math.sin(t * .7) * .04;
  const branch = (x, y, a, len, depth) => {
    const x2 = x + Math.cos(a) * len, y2 = y - Math.sin(a) * len;
    g.strokeStyle = '#080101'; g.lineWidth = Math.max(1.5, s * .006 * depth);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (depth > 0) for (const d of [-.42, .38]) branch(x2, y2, a + d + wind * (6 - depth) * .2, len * .72, depth - 1);
  };
  branch(s * .44, s * .66, Math.PI / 2, s * .16, 6);
}

// Son of Spergy: a faded portrait on crimson, three symbols at top left.
function paintPortrait(g, s, t) {
  g.fillStyle = '#6a100e'; g.fillRect(0, 0, s, s);
  const glow = g.createRadialGradient(s * .55, s * .45, s * .05, s * .55, s * .5, s * .7);
  glow.addColorStop(0, 'rgba(150,40,30,.35)'); glow.addColorStop(1, 'rgba(40,0,0,.4)');
  g.fillStyle = glow; g.fillRect(0, 0, s, s);
  g.strokeStyle = '#d8604e'; g.lineWidth = s * .01;
  // cross, ouroboros, tree of life
  const cx = s * .1;
  g.beginPath(); g.moveTo(cx, s * .05); g.lineTo(cx, s * .13); g.moveTo(cx - s * .04, s * .09); g.lineTo(cx + s * .04, s * .09); g.stroke();
  g.beginPath(); g.arc(cx, s * .2, s * .035, .4, Math.PI * 2); g.stroke();
  for (const [dx, dy] of [[0, .28], [-.025, .31], [.025, .31], [0, .34], [-.025, .37], [.025, .37], [0, .4]]) { g.beginPath(); g.arc(cx + s * dx, s * dy, s * .009, 0, Math.PI * 2); g.stroke(); }
  // shirt, neck, head
  g.fillStyle = '#3e7a48'; g.beginPath(); g.moveTo(s * .2, s); g.quadraticCurveTo(s * .25, s * .72, s * .55, s * .7); g.quadraticCurveTo(s * .85, s * .72, s * .9, s); g.fill();
  g.fillStyle = '#2a5a33'; g.beginPath(); g.moveTo(s * .47, s * .72); g.lineTo(s * .55, s * .84); g.lineTo(s * .63, s * .72); g.fill();
  g.fillStyle = '#9a6244'; g.fillRect(s * .5, s * .6, s * .1, s * .13);
  const breathe = 1 + Math.sin(t * 1.2) * .004;
  g.fillStyle = '#b8795a'; g.beginPath(); g.ellipse(s * .55, s * .46, s * .14 * breathe, s * .18 * breathe, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#140a08'; g.beginPath(); g.ellipse(s * .55, s * .33, s * .145, s * .07, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#3a1e14'; g.fillRect(s * .48, s * .44, s * .05, s * .012); g.fillRect(s * .58, s * .44, s * .05, s * .012); g.fillRect(s * .51, s * .55, s * .08, s * .01);
}

const painters = {globe: paintGlobe, house: paintHouse, city: paintCity, persimmon: paintPersimmon, tree: paintTree, portrait: paintPortrait};

// Draw `art` into `canvas` as a grid of coloured glyphs. `cols` sets the grain.
export function printCover(canvas, art, cols, t = 0) {
  const rows = cols, src = printCover.src ||= document.createElement('canvas');
  src.width = src.height = cols * 2;
  const sg = src.getContext('2d', {willReadFrequently: true});
  painters[art](sg, cols * 2, t);
  const px = sg.getImageData(0, 0, cols * 2, cols * 2).data;
  const dpr = Math.min(2, window.devicePixelRatio || 1), size = canvas.clientWidth || 160;
  canvas.width = canvas.height = Math.round(size * dpr);
  const g = canvas.getContext('2d'), cell = canvas.width / cols;
  g.fillStyle = '#0c0d0c'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.font = `600 ${cell * 1.12}px "Courier New", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let r = 0, gg = 0, b = 0;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const i = ((y * 2 + dy) * cols * 2 + x * 2 + dx) * 4; r += px[i]; gg += px[i + 1]; b += px[i + 2];
    }
    r /= 4; gg /= 4; b /= 4;
    const luma = (r * .24 + gg * .65 + b * .11) / 255;
    if (luma < .045) continue;
    const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(Math.pow(luma, .8) * RAMP.length))];
    const lift = 1.55;
    g.fillStyle = `rgb(${Math.min(255, r * lift)},${Math.min(255, gg * lift)},${Math.min(255, b * lift)})`;
    g.fillText(ch, (x + .5) * cell, (y + .55) * cell);
  }
}
