import * as THREE from '../vendor/three/three.module.js';
import {TAU} from './stage.mjs';

const {sin, cos, floor} = Math;
const {lerp} = THREE.MathUtils;

function noise(x, y) {
  const i=floor(x), j=floor(y), u=x-i, v=y-j;
  function value(a,b) {
    const n = Math.imul(a,1619) ^ Math.imul(b,31337);
    return (Math.imul(n ^ (n >>> 11), 1597334677) >>> 0) / 4294967296;
  }
  const f=u*u*(3-2*u);
  return lerp(lerp(value(i,j),value(i+1,j),f),lerp(value(i,j+1),value(i+1,j+1),f),v*v*(3-2*v));
}

// Bake the layered cloud cover into the sky once. The dome surrounds all orbit
// angles, so a low horizon stays behind the terrain even on a very wide screen.
export function sky(s, horizon, cloud, zenith='#081123', wisps=1) {
  const geo=new THREE.SphereGeometry(42,416,80,0,TAU,.70,1.66);
  const pos=geo.attributes.position, colors=[], seed=s.random()*83;
  const low=new THREE.Color(horizon), top=new THREE.Color(zenith), haze=new THREE.Color(cloud), c=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    const u=x*.14+seed+z*.05,v=y*.55+.43*sin(u);
    const mist=.54*noise(u,v)+.26*noise(u*2.3,v*2.7)+.14*noise(u*5,v*6)+.06*noise(u*11,v*12);
    const altitude=THREE.MathUtils.smoothstep(y,-5,19);
    const bank=THREE.MathUtils.smoothstep(mist,.41,.82)*(.82-.55*altitude)*wisps;
    colors.push(...c.copy(low).lerp(top,altitude).lerp(haze,bank).multiplyScalar(.21).toArray());
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const dome=s.mesh(s.scene,geo,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.BackSide}),[0,0,0]);
  s.animate(t=>{dome.rotation.y=.0016*t;});
}

export function sun(s,x,y,r,color,portrait=[x*.65,y+1,.78]) {
  const p=s.anchor(x,y,-13,1,portrait);
  s.ball(p,[0,0,0],[r,r,r],new THREE.MeshBasicMaterial({color,fog:false}));
  const halo=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{tint:{value:new THREE.Color(color)}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 vUv; uniform vec3 tint;
      void main(){float a=max(0.,1.-2.*length(vUv-.5)); gl_FragColor=vec4(tint,.55*pow(a,5.));}`
  });
  s.mesh(p,new THREE.PlaneGeometry(r*10,r*10),halo,[0,0,-.08]);
  s.sunAnchor=p;
  return p;
}

// Triangulated ridgelines with crevices that continue down the slope.
export function ridges(s,base,height,colors,z=-12) {
  colors.forEach((color,k)=>{
    const geo=new THREE.PlaneGeometry(86,7,250,14),pos=geo.attributes.position;
    const seed=51*s.random();
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i), u=pos.getY(i)/7+.5;
      const crest=.24+.53*noise(x*.22,seed)+.19*noise(x*.72,seed)+.12*noise(x*2,seed);
      pos.setXYZ(i,x+u*.42*sin(x*.42),base-1+(1+height*crest)*u,
        z-5*(colors.length-k-1)+(1-u)*(4+1.5*sin(x)+.63*sin(x*3.7)));
    }
    geo.computeVertexNormals();
    s.mesh(s.scene,geo,color,[0,0,0]);height*=.67;
  });
}

export function pines(s,base,z,height,count=140) {
  const trees=Array.from({length:count},()=>[(s.random()-.5)*48,z-s.random()*4,height*(.24+.86*s.random())]);
  s.scatter(s.scene,new THREE.ConeGeometry(1,1,7),count*4,(o,i)=>{
    const [x,d,h]=trees[floor(i/4)], level=i%4, width=h*(.195-level*.028);
    o.position.set(x,base+h*(.21+.19*level),d);
    o.scale.set(width,.46*h,width);o.rotation.y=i*2.4;
    return ['#112e32','#1c4241','#24534d','#31675a'][level];
  });
}

export function flecks(s, count, color, speed=.13, size=.04, spread=28) {
  const particles=s.scatter(s.scene,'speck',count,(o,i)=>{
    o.position.set((s.random()-.5)*spread,s.random()*16-8,(s.random()-.5)*13);
    o.scale.setScalar(size*(.45+s.random()));
    o.scale.x*=1.45; o.rotation.z=i;
    return color;
  },true);
  // Wrap individual flakes in local space on the GPU, without moving the whole sheet.
  const material=new THREE.MeshBasicMaterial();
  const clock={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock;
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
      vec3 origin=instanceMatrix[3].xyz;
      float y=mod(origin.y+8.+clock*(.8+.24*sin(origin.x)),16.)-8.;
      mvPosition.xy+=vec2(.42*sin(origin.z+clock*.8+y*.7),y-origin.y);
      mvPosition=modelViewMatrix*mvPosition;
      gl_Position=projectionMatrix*mvPosition;`);
  };
  particles.material=material;
  particles.frustumCulled=false;
  s.animate(t=>{clock.value=t*speed;});
}

export function water(s,y,colors,glint='#8cb0b1') {
  const surface=s.terrain((x,z)=>y+.048*sin(2.6*z+x+.6*sin(x-z))+.025*cos(5*z-.5*x),colors);
  const lights=s.scatter(s.scene,'box',580,(o,i)=>{
    o.position.set((s.random()-.5)*38,y+.042,(s.random()-.63)*21);
    o.scale.set(.065+s.random()**2*.50,.014+s.random()*.024,.025+s.random()*.06);
    o.rotation.y=.08*sin(i);
    return i%9?colors[1]:glint;
  },true);
  // Project a broken column of reflected light onto the waves. Read the sun
  // after layout so its portrait position and a change in view both line up.
  const clock={value:0}, source={value:new THREE.Vector3(0,-100,0)};
  surface.material.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock;
    shader.uniforms.source=source;
    shader.vertexShader='varying vec3 waterPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      waterPosition=(modelMatrix*vec4(position,1.)).xyz;`);
    shader.fragmentShader='uniform float clock; uniform vec3 source; varying vec3 waterPosition;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (source.y > 0.) {
        vec3 ray=normalize(waterPosition-cameraPosition);
        vec3 light=normalize(source-cameraPosition);
        float a=ray.x*light.z-ray.z*light.x;
        vec2 q=waterPosition.xz;
        float ripple=sin(q.y*13.+1.4*sin(q.x*3.+clock)+clock*1.6)+.58*sin(8.*q.x+q.y*5.-clock);
        float glimmer=smoothstep(.45,1.53,ripple)*exp(-265.*a*a);
        outgoingLight+=vec3(1.,.47,.17)*glimmer;
      }
      #include <opaque_fragment>`);
  };
  s.animate(t=>{
    clock.value=t;
    if(s.sunAnchor) source.value.copy(s.sunAnchor.position);
    surface.position.x=.25*sin(.43*t);
    lights.position.z=.23*sin(.75*t); lights.position.y=.019*sin(t*.9);
  });
}

export function gulls(s,x,y,scale=1) {
  const flock=s.anchor(x,y,-5,scale,[x*.86,y+.85,.66]);
  for(let i=0;i<5;i++){
    const bird=s.group(flock,(i-2)*.74,sin(i*2.5)*.38,i%3-.5);
    const wings=[-1,1].map(side=>{
      const wing=s.group(bird);
      s.limb(wing,[[0,0,0],[side*.18,.13,0],[side*.41,.16,-.1]],[.037,.055,.008],'#e3d2ae');
      return wing;
    });
    s.animate(t=>{
      bird.position.y=.38*sin(i*2.5)+.19*sin(t*.6+i);bird.position.x=(i-2)*.74+.8*sin(t*.21);
      wings.forEach((wing,j)=>{wing.rotation.z=(j?1:-1)*.5*sin(t*2.2+i);});
    });
  }
}

export function rocks(s,base,z,count=85,color='#414555') {
  s.scatter(s.scene,new THREE.DodecahedronGeometry(1),count,(o,i)=>{
    const h=.055+.5*s.random()**3;
    o.position.set((s.random()-.5)*32,base,z+(s.random()-.5)*8);
    o.scale.set(h*1.7,h,h*1.2);o.rotation.set(i*.21,i*.54,i*.72);
    return color;
  });
}

export function bloom(s,parent,x,y,z,r,color,petals=9) {
  const flower=s.group(parent,x,y,z);
  s.scatter(flower,'pebble',petals,(o,i)=>{
    const a=TAU*i/petals;
    o.position.set(.55*r*cos(a),.55*r*sin(a),0);
    o.rotation.set(0,-.22,a,'ZXY');o.scale.set(.57*r,.24*r,.13*r);
    return color;
  });
  s.ball(flower,[0,0,.12*r],[.34*r,.34*r,.21*r],'#ffc058',true);
  return flower;
}
