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
for (const link of document.querySelectorAll('.enlarge')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    viewer.querySelector('div').replaceChildren(link.querySelector('img').cloneNode());
    viewer.querySelector('a').hidden = !link.querySelector('.sonar');
    viewer.showModal();
  });
}
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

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
