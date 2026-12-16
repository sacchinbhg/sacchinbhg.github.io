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

// Miss Dong: the oxblood sleeve and a guitarist in the shade of the courtyard.
function paintCourtyard(g, s, t) {
  g.save(); g.scale(s / 128, s / 128);
  const ink = '#171215', paper = '#ffe8bc';
  const oval = (x, y, w, h, colour) => {
    g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.fill();
  };
  const band = g.createLinearGradient(0, 0, 128, 38);
  band.addColorStop(0, '#501d21'); band.addColorStop(.5, '#984f42'); band.addColorStop(1, '#67252b');
  g.fillStyle = band; g.fillRect(0, 0, 128, 128);
  g.fillStyle = paper;
  g.font = 'bold 32px KaiTi, STKaiti, serif'; g.fillText('董', 51, 34);
  g.font = 'bold 19px KaiTi, STKaiti, serif'; g.fillText('小姐', 82, 34);
  g.font = 'bold 5px sans-serif'; g.fillText('DONG', 85, 10); g.fillText('XIAO JIE', 85, 15);
  g.font = 'bold 7px serif'; g.fillText('宋 冬 野', 6, 35);
  g.fillStyle = '#bd3423'; g.fillRect(47, 29, 4, 7);

  // Tiled eaves, weathered brick and a double gate.
  g.fillStyle = '#38292a'; g.fillRect(4, 42, 120, 82);
  for (let y = 48; y < 107; y += 5) {
    for (let x = 4 - (y % 2) * 5; x < 124; x += 10) {
      g.fillStyle = ['#b99b84', '#81665b', '#d5b594', '#967466'][Math.abs(x * 17 + y * 31) % 7 % 4];
      g.fillRect(Math.max(x, 4), y, Math.min(x + 9.5, 124) - Math.max(x, 4), 4.4);
    }
  }
  g.fillStyle = '#dfc5a7';
  for (let x = 5; x < 124; x += 4) g.fillRect(x, 43, 3, 2);
  g.fillStyle = ink; g.fillRect(70, 47, 32, 61); g.fillRect(66, 47, 40, 4);
  g.fillStyle = '#56403a'; g.fillRect(85, 51, 1, 56); g.fillRect(67, 107, 38, 3);
  g.fillStyle = '#9c4434'; g.fillRect(89, 58, 7, 10);
  for (const x of [81, 90]) {
    oval(x, 79, 2.3, 3, '#d6ab73'); oval(x, 80, 1.2, 1.7, ink);
  }
  // Light moving through the branches.
  g.fillStyle = '#352524'; g.fill(new Path2D('M8 111L15 71L7 42H16L22 58L32 42H43L24 65L21 111Z'));
  for (let i = 0; i < 46; i++) {
    const x = 10 + i * 19 % 50, y = 48 + i * 13 % 20;
    oval(x + 1.5 * Math.sin(t + i), y, 5, 3, i % 4 ? '#2b2020' : '#644b3d');
  }
  // Worn paving stones catch the light beyond the shadow of the tree.
  for (let k = 0; k < 32; k++) {
    g.fillStyle = k % 3 ? '#614b41' : '#947360';
    g.fillRect(6 + k * 43 % 107, 111 + k * 7 % 12, 3 + k % 7, 1.5);
  }
  // Seated player and acoustic guitar.
  oval(33, 118, 27, 3, ink); oval(32, 94, 15, 19, ink);
  oval(33, 72, 8, 9, '#bd9279'); oval(31, 68, 9, 6, ink);
  g.fillStyle = ink; g.fill(new Path2D('M28 99L54 99L60 119H54L48 107L39 108L34 119H25Z'));
  g.save(); g.translate(34, 93); g.rotate(-.36);
  oval(-5, 0, 10, 11, '#dbab79'); oval(6, 0, 7, 8, paper);
  g.fillStyle = ink; g.fillRect(4, -2, 31, 4); g.fillRect(30, -3, 7, 6);
  g.fillStyle = '#dbab79'; g.fillRect(7, -.6, 28, 1.2);
  oval(2, 0, 3.6, 3.6, ink); oval(20, 1, 2, 4, '#d7a485');
  g.restore();
  g.strokeStyle = '#ac8066'; g.lineWidth = 3.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(20, 87); g.lineTo(25, 96); g.lineTo(34, 92 + Math.sin(t * 5) * 2); g.stroke();
  g.restore();
}

// These sleeves share a 128-unit drawing surface. Restart the seed each frame
// so foliage, stars and drops keep their positions as the light changes.
function illustration(paint) {
  return (g, size, t) => {
    let seed = 27;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
    const dot = (colour, x, y, r) => {
      g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    const path = (colour, d) => { g.fillStyle = colour; g.fill(new Path2D(d)); };
    g.save(); g.scale(size / 128, size / 128);
    paint(g, t, {box, dot, path, random});
    g.restore();
  };
}

const oregon = illustration((g, t, {box, path, random}) => {
  box('#f6dea6', 0, 0, 128, 128);
  g.beginPath(); g.rect(8, 8, 112, 96); g.clip();
  box('#dc9160', 8, 8, 112, 96);
  path('#c16738', 'M0 52L18 39L41 42L76 18L98 34L128 22V90H0Z');
  path('#633a25', 'M0 42L42 64L80 47L99 50L128 38V90H0Z');
  box('#ba7040', 0, 68, 128, 38);
  for (let i = 0; i < 30; i++) {
    box('#ffc475', 49 + random() * 26 + 3 * Math.sin(i + t), 68 + random() * 36, 3 + random() * 8, 1.2);
  }
  // Fir branches overlap the hazy water.
  for (const [x, y, height] of [[98, 30, 61], [116, 16, 80], [33, 43, 51], [13, 19, 85], [23, 32, 71]]) {
    box('#251916', x - 1, y, 2, height + 18);
    for (let i = 0; i < 9; i++) {
      const a = y + height * i / 11, w = (i + 2) * height / 48;
      path('#291d17', `M${x} ${a}l${-w} ${height / 4}l${w} -4l${w} 4Z`);
    }
  }
  path('#241815', 'M0 80L27 91L51 98L81 101L128 83V110H0Z');
});

const lastTrain = illustration((g, t, {box, dot, path, random}) => {
  box('#192c2d', 0, 0, 128, 128);
  box('#acc3b1', 3, 0, 122, 104);
  box('#638781', 11, 0, 106, 95);
  for (let i = 0; i < 15; i++) {
    const x = ((i * 11 + 165 - t * 5 % 165) % 165) - 20, y = 36 + random() * 32;
    box('#34565b', x, y, 10, 94 - y);
    for (let j = 0; j < 3; j++) dot('#ffd996', x + 4, y + 5 + 8 * j, random() * 2);
  }
  for (let i = 0; i < 54; i++) {
    const y = (random() * 94 + t * (3 + random() * 9)) % 94;
    box('#b8e5de', random() * 102 + 13, y, 1, 2 + random() * 4);
  }
  box('#213133', 0, 90, 128, 4);
  box('#ced3b5', 0, 99, 128, 5);
  // A reader's profile and a book resting on the sill.
  path('#162023', 'M94 93Q54 87 67 44Q71 20 95 24Q118 29 115 67L124 105Z');
  path('#f6c68d', 'M69 45Q72 55 61 61L67 63Q66 76 77 74L74 88L91 79L84 55L77 42L76 54Z');
  path('#f6ebce', 'M53 128Q60 91 76 80L90 75Q110 83 118 128Z');
  path('#ba5338', 'M13 94L42 103L56 92L51 118L36 127L18 119Z');
  box('#ffe8ab', 37, 104, 2, 21);
});

const forest = illustration((g, t, {box, dot, path, random}) => {
  box('#a7bb58', 0, 0, 128, 128);
  const light = g.createRadialGradient(75, 62, 9, 75, 62, 78);
  light.addColorStop(0, '#fdffc3'); light.addColorStop(.54, '#88ba34'); light.addColorStop(1, '#13412a');
  box(light, 0, 0, 128, 128);
  for (let i = 0; i < 19; i++) {
    const x = random() * 124;
    box('#37612a', x, 0, 1 + random() * 3, 99);
  }
  path('#173321', 'M0 0H12L32 43L44 0H51L35 61L42 114H19L25 54Z M88 0H95L110 42L115 0H125L116 114H99L105 46Z');
  for (let i = 0; i < 330; i++) {
    const x = random() * 128, y = random() * 128;
    if (Math.abs(x - 70) + .75 * Math.abs(y - 68) < 36) continue;
    const c = ['#7fba24', '#21541d', '#426c1c', '#cada45', '#154328'][i % 5];
    dot(c, x + Math.sin(i + t) * 1.4, y, 2 + random() * 5);
  }
  path('#618927', 'M0 111L69 95L128 109V128H0Z');
  dot('#212817', 68, 62, 5);
  path('#fff8c8', 'M64 66L73 67L78 83L74 81L80 104L55 106L62 82L58 83Z');
  for (let i = 0; i < 36; i++) box('#bfda44', random() * 128, 106 + random() * 22, 5, 1.8);
});

const spectrum = illustration((g, t, {box, dot, random}) => {
  box('#090712', 0, 0, 128, 128);
  const colours = ['#5751d2', '#1373db', '#68caff', '#ff4331', '#ff7619', '#ffd635', '#fff3c9'];
  g.translate(64, 68); g.rotate(-.68);
  for (let i = 0; i < 600; i++) {
    const x = random() * 156 - 78, spread = (random() + random() - 1) * 54;
    const y = spread + 15 * Math.sin(x * .062 + t * .35);
    const band = Math.max(0, 6 - Math.floor(Math.abs(spread) / 5.8 + random() * 2));
    dot(colours[band], x, y, .5 + random() * (band < 3 ? 2.1 : 4.1));
  }
  g.rotate(.68); g.font = 'bold 12px sans-serif';
  for (let i = 0; i < 5; i++) {
    g.fillStyle = ['#ed4249', '#e4ac52', '#73a1ba', '#f44623', '#68aab0'][i];
    g.fillText('IN RAINBOWS', -57, -52 + 13 * i);
  }
});

const ribbons = illustration((g, t, {box, random}) => {
  box('#391335', 0, 0, 128, 128);
  for (let i = 0; i < 42; i++) {
    const y = random() * 158, bend = random() * 115;
    const drift = Math.cos(t * .65 + i) * 4;
    g.strokeStyle = ['#ff1680', '#ab2050', '#ed342d', '#fc965f', '#ffd395', '#743285'][i % 6];
    g.globalAlpha = i < 20 ? .62 : .9;
    g.lineWidth = i < 20 ? 13 : 1 + random() * 2;
    g.beginPath(); g.moveTo(-6, y);
    g.bezierCurveTo(42, bend + 90, 48 + drift, -bend, 136, 128 - y * .46);
    g.stroke();
  }
});

const microphone = illustration((g, t, {box, dot, path, random}) => {
  const backdrop = g.createLinearGradient(0, 0, 128, 32);
  backdrop.addColorStop(0, '#86261e'); backdrop.addColorStop(.42, '#321621'); backdrop.addColorStop(1, '#27657a');
  box(backdrop, 0, 0, 128, 128);
  for (let i = 0; i < 43; i++) dot(i % 2 ? '#b45933' : '#578b9e', random() * 128, random() * 128, random() * 2);
  g.translate(63, 58); g.rotate(.35);
  box('#110f15', -5, 19, 10, 76); box('#a8b8ba', -4, 19, 2, 76);
  path('#eee7d6', 'M-20 1V-19Q-20 -36 0 -36T20 -19V1Q20 20 0 20T-20 1Z');
  for (let y = -26; y <= 6; y += 6) {
    box('#1a1d22', -18, y, 14, 3.5); box('#26202a', 4, y, 14, 3.5);
  }
  g.strokeStyle = '#b3b7a9'; g.lineWidth = 4;
  g.stroke(new Path2D('M-26 -6V3Q-26 27 0 27T26 3V-6'));
  dot('#fff5cb', -14, -30, 2.5 + Math.sin(t * 1.5));
});

const moon = illustration((g, t, {box, dot, path, random}) => {
  const sky = g.createLinearGradient(0, 0, 0, 115);
  sky.addColorStop(0, '#243f87'); sky.addColorStop(.6, '#5facc7'); sky.addColorStop(1, '#f4df9b');
  box(sky, 0, 0, 128, 128);
  for (let i = 0; i < 40; i++) dot('#fff8d5', random() * 128, random() * 76, random() * 1.3);
  dot('#fff2b7', 80, 43, 21);
  g.strokeStyle = '#f8c278'; g.lineWidth = 1.8;
  g.beginPath(); g.ellipse(80, 43, 51, 10, -.4, 0, Math.PI); g.stroke();
  for (let j = 0; j < 3; j++) {
    const colour = ['#ffe8b6', '#dd8a70', '#354671'][j];
    for (let i = 0; i < 9; i++) {
      const x = i * 18 + Math.cos(t * .4 + j) * 6;
      dot(colour, x, 97 + j * 18 - Math.abs(x - 63) * .18, 12 + random() * 13);
    }
  }
  path('#142640', 'M0 105L22 112L59 122L91 119L128 105V128H0Z');
});

const painters = {
  globe: paintGlobe, house: paintHouse, city: paintCity, persimmon: paintPersimmon, tree: paintTree,
  portrait: paintPortrait, courtyard: paintCourtyard, oregon, lastTrain, forest, spectrum, ribbons, microphone, moon
};

// Draw `art` into `canvas` as a grid of coloured glyphs. `cols` sets the grain.
export function printCover(canvas, art, cols, t = 0) {
  const rows = cols, src = printCover.src ||= document.createElement('canvas');
  if (src.width !== cols * 2) src.width = src.height = cols * 2;
  const sg = src.getContext('2d', {willReadFrequently: true});
  painters[art](sg, cols * 2, t);
  const px = sg.getImageData(0, 0, cols * 2, cols * 2).data;
  const dpr = Math.min(2, window.devicePixelRatio || 1), size = canvas.clientWidth || 160;
  const pixels = Math.round(size * dpr);
  if (canvas.width !== pixels || canvas.height !== pixels) canvas.width = canvas.height = pixels;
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
