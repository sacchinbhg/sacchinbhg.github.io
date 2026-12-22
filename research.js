// Parallel survey passes across two ridges, projected at an oblique angle.
function drawSurvey(svg) {
  const ridge = (x, z, cx, cz, w, h) =>
    Math.exp(-(((x-cx)/w)**2 + ((z-cz)/h)**2));
  for (let row = 0; row <= 38; row++) {
    const z = row/38;
    const line = document.createElementNS(svg.namespaceURI, 'polyline');
    const points = [];
    for (let j = 0; j <= 180; j++) {
      const x = j/180;
      const height = 93*ridge(x,z,.64+.12*z,.45,.145,.34)
        + 47*ridge(x,z,.33,.67,.12,.24)
        + 6*Math.sin(22*x+4*z) + 3*Math.cos(47*x-8*z);
      points.push([(86+464*x-76*z).toFixed(1), (105+57*z-height).toFixed(1)]);
    }
    line.setAttribute('points', points.join(' '));
    line.style.opacity = .34 + .62*z;
    svg.append(line);
  }
}

drawSurvey(document.querySelector('[data-plot="survey"]'));

const viewer = document.querySelector('dialog');
const pane = viewer.querySelector('.figure-view');
const pointers = new Map();
let figure, zoom = 1, offsetX = 0, offsetY = 0;

// Coordinates are relative to the pane centre. Keep the point under a pinch
// stationary while scaling, and keep the image edges inside reach.
function renderFigure() {
  const limitX = Math.max(0, (figure.offsetWidth * zoom - pane.clientWidth) / 2);
  const limitY = Math.max(0, (figure.offsetHeight * zoom - pane.clientHeight) / 2);
  offsetX = Math.max(-limitX, Math.min(limitX, offsetX));
  offsetY = Math.max(-limitY, Math.min(limitY, offsetY));
  figure.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`;
  pane.classList.toggle('can-pan', limitX > 0 || limitY > 0);
  viewer.querySelector('output').value = Math.round(zoom * 100) + '%';
  viewer.querySelector('[data-zoom="out"]').disabled = zoom <= 1;
  viewer.querySelector('[data-zoom="in"]').disabled = zoom >= 8;
}
function scaleFigure(value, x = 0, y = 0) {
  const next = Math.max(1, Math.min(8, value));
  offsetX = x + (offsetX - x) * next / zoom;
  offsetY = y + (offsetY - y) * next / zoom;
  zoom = next;
  renderFigure();
}
for (const link of document.querySelectorAll('.enlarge')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    figure = link.querySelector('img').cloneNode();
    figure.loading = 'eager';
    figure.draggable = false;
    pane.replaceChildren(figure);
    viewer.querySelector('a').hidden = !figure.classList.contains('sonar');
    viewer.showModal();
    // Start wide diagrams at the left, where their reading order begins.
    const diagram = link.closest('#scout-paper');
    zoom = diagram && pane.clientWidth < 760 ? 2.5 : 1;
    offsetX = zoom > 1 ? pane.clientWidth : 0;
    offsetY = 0;
    renderFigure();
  });
}
new ResizeObserver(() => { if (viewer.open) renderFigure(); }).observe(pane);
viewer.addEventListener('close', () => pointers.clear());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
  const action = event.target.dataset.zoom;
  if (action) scaleFigure(action === 'fit' ? 1 : zoom * (action === 'in' ? 1.5 : 1 / 1.5));
});
viewer.addEventListener('keydown', event => {
  const steps = {ArrowLeft:[64,0], ArrowRight:[-64,0], ArrowUp:[0,64], ArrowDown:[0,-64]};
  const step = steps[event.key];
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (step) {
    offsetX += step[0];
    offsetY += step[1];
    renderFigure();
  } else if (event.key === '+' || event.key === '=') scaleFigure(zoom * 1.5);
  else if (event.key === '-') scaleFigure(zoom / 1.5);
  else if (event.key === '0') scaleFigure(1);
  else return;
  event.preventDefault();
});
function gesture() {
  const [a, b = a] = pointers.values();
  const rect = pane.getBoundingClientRect();
  return {
    x: (a.clientX + b.clientX) / 2 - rect.left - rect.width / 2,
    y: (a.clientY + b.clientY) / 2 - rect.top - rect.height / 2,
    span: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  };
}
pane.addEventListener('pointerdown', event => {
  if (event.button !== 0 || pointers.size >= 2) return;
  pane.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, event);
});
pane.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId)) return;
  const before = gesture();
  pointers.set(event.pointerId, event);
  const after = gesture();
  offsetX += after.x - before.x;
  offsetY += after.y - before.y;
  scaleFigure(before.span ? zoom * after.span / before.span : zoom, after.x, after.y);
});
pane.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));

const clip = document.querySelector('video');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      clip.play().catch(() => {}); // Native controls remain available.
    }
  }, {threshold: 0.5});
  observer.observe(clip);
}
