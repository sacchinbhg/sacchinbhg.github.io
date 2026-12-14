const scout = document.querySelector('#scout');
const weighting = scout.querySelector('input');
function trajectories() {
  const plot = scout.querySelector('svg');
  plot.replaceChildren();
  for (let i = -6; i <= 6; i++) {
    const score = Math.exp(-((i + 3)**2) / 6);
    const weight = 1 - (1-score)*Number(weighting.value)/100;
    const path = document.createElementNS(plot.namespaceURI, 'path');
    path.setAttribute('d', 'M18 103 C106 103 138 '+(80-i*8)+' 330 '+(86+i*11));
    path.style.stroke = score > .75 ? '#ffce83' : '#92cfcb';
    path.style.strokeWidth = 1+weight*1.3;
    path.style.opacity = .08+.85*weight;
    plot.append(path);
  }
}
weighting.oninput = trajectories;
trajectories();

const wipe = document.querySelector('.wipe input');
wipe.oninput = () => {
  wipe.parentElement.style.setProperty('--share', wipe.value+'%');
  wipe.setAttribute('aria-valuetext', wipe.value+'% camera, '+(100-wipe.value)+'% disparity');
};
wipe.oninput();

const relief = document.querySelector('#relief');
relief.addEventListener('toggle', async () => {
  if (!relief.open) return;
  try {
    const [THREE, grid] = await Promise.all([
      import('./vendor/three/three.module.js'),
      fetch('images/research/wilson.json').then(r=>r.json())
    ]);
    buildRelief(THREE, grid);
  } catch {
    relief.querySelector('canvas').hidden = true;
    relief.querySelector('label').hidden = true;
    relief.querySelector('p').innerHTML = '3D preview unavailable. <a href="https://arxiv.org/pdf/2611.33118#page=6">View the map in Figure 7</a>.';
  }
}, {once:true});

function buildRelief(T, grid) {
  const surface = relief.querySelector('canvas'), angle = relief.querySelector('input');
  const renderer = new T.WebGLRenderer({canvas:surface, antialias:true});
  renderer.setSize(900,660,false);
  renderer.setClearColor(0x09171e);
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-72,72,52.8,-52.8,.1,500);
  camera.position.set(0,110,145);
  camera.lookAt(0,0,0);
  const positions=[], colors=[], indices=[];
  // Figure 7 spans 100 m horizontally, with a -15 to -10 m color scale.
  const n=grid.length;
  grid.forEach((row,j)=>row.forEach((v,i)=>{
    const k=j*n+i;
    const neighbors=grid.slice(Math.max(0,j-1),j+2).flatMap(r=>r.slice(Math.max(0,i-1),i+2)).filter(x=>x!==null);
    const value=neighbors.reduce((a,b)=>a+b,0)/(neighbors.length||1);
    positions.push((i-31.5)*100/n,(value/255-.2)*30,(j-31.5)*100/n);
    const t=T.MathUtils.clamp((value-38)/70,0,1);
    colors.push(...new T.Color('#135183').lerp(new T.Color('#47dbcf'),Math.min(1,t*2)).lerp(new T.Color('#ffca6b'),Math.max(0,t*2-1)).toArray());
    if(i && j && [v,row[i-1],grid[j-1][i],grid[j-1][i-1]].every(x=>x!==null))
      indices.push(k-n-1,k-1,k,k-n-1,k,k-n);
  }));
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  const sun=new T.DirectionalLight(0xffffff,3);
  sun.position.set(-3,3,2);
  scene.add(mesh,sun,new T.AmbientLight(0xffffff,.85));
  function render() {
    mesh.rotation.y=angle.value*Math.PI/180;
    renderer.render(scene,camera);
  }
  angle.oninput=render;
  surface.onpointerdown=e=>{
    surface.setPointerCapture(e.pointerId);
    const x=e.clientX,start=Number(angle.value);
    surface.onpointermove=ev=>{
      if(!surface.hasPointerCapture(ev.pointerId)) return;
      angle.value=((start+(ev.clientX-x)*360/surface.clientWidth+540)%360)-180;
      render();
    };
  };
  render();
}
