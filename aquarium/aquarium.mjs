import * as THREE from '../vendor/three/three.module.js';
import {makeFish,makeTurtle,makeRay,makeJelly,makeHabitat} from './creatures.mjs';
import {rng} from '../models/geometry.mjs';
import {FlowWorld} from '../models/flow.mjs';

export function makeAquarium({seed, generation, pixelRatio}) {
  const scene = new THREE.Scene();
  let horizontal = 8.6, narrowLayout = null;
  scene.background=new THREE.Color('#07151e');scene.fog=new THREE.FogExp2('#071b27',.038);
  const hemisphere=new THREE.HemisphereLight('#a7e9ed','#34324d',1.5);scene.add(hemisphere);
  const sun=new THREE.DirectionalLight('#d3faf0',2.7);sun.position.set(-5,8,7);scene.add(sun);
  const rim=new THREE.DirectionalLight('#7fa8eb',1.8);rim.position.set(5,2,-5);scene.add(rim);
  const coralLight=new THREE.PointLight('#ec9875',18,14,2);coralLight.position.set(-4,-2,3);scene.add(coralLight);

  // A sculpted sand bed and moving caustic light place the creatures in one volume.
  const floorGeo=new THREE.PlaneGeometry(38,22,64,36);floorGeo.rotateX(-Math.PI/2);
  const floorPositions=floorGeo.attributes.position;
  for(let i=0;i<floorPositions.count;i++){
    const x=floorPositions.getX(i),z=floorPositions.getZ(i);
    floorPositions.setY(i,-4.40+.15*Math.sin(x*.63+z*.6)+.055*Math.sin(x*2.3-z*.7));
  }
  floorGeo.computeVertexNormals();
  const floorMat=new THREE.ShaderMaterial({uniforms:{time:{value:0}},side:THREE.DoubleSide,
    vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 p; uniform float time;
    void main(){
      vec2 q=p.xz;float a=sin(q.x*2.8+sin(q.y*2.4+time*.32))+sin(q.y*3.4-sin(q.x*1.9-time*.27));
      float b=sin(q.x*3.6+q.y*1.2-time*.22)+cos(q.y*2.2-q.x*.8+time*.31);
      float caustic=pow(max(0.,1.-abs(a)*.62),12.)*.65+pow(max(0.,1.-abs(b)*.7),16.)*.35;
      float grain=fract(sin(dot(q,vec2(219.3,371.1)))*43758.5453);
      vec3 c=vec3(.012,.032,.035)+vec3(.078,.13,.12)*caustic;
      c+=grain*.004;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const floor=new THREE.Mesh(floorGeo,floorMat);scene.add(floor);

  const bubbleGeo=new THREE.BufferGeometry(),bubbleData=new Float32Array(290*3),bubbleRandom=rng(71);
  for(let i=0;i<bubbleData.length;i+=3){bubbleData[i]=(bubbleRandom()-.5)*19;bubbleData[i+1]=(bubbleRandom()-.5)*12;bubbleData[i+2]=(bubbleRandom()-.5)*9;}
  bubbleGeo.setAttribute('position',new THREE.BufferAttribute(bubbleData,3));
  const bubbleMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},pixelRatio:{value:pixelRatio}},
    vertexShader:`uniform float time,pixelRatio; varying float fade;
      void main(){vec3 p=position;p.y=mod(p.y+6.+time*(.16+.02*mod(position.x,3.)),12.)-6.;p.x+=sin(time*.4+p.y)*.08;
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((78.+32.*sin(position.y*12.))/-mv.z,2.,8.)*pixelRatio;fade=.25+.21*sin(position.x*2.);}`,
    fragmentShader:'varying float fade;void main(){float d=length(gl_PointCoord-.5);float ring=(1.-smoothstep(.36,.5,d))*smoothstep(.17,.36,d);gl_FragColor=vec4(.45,.75,.8,ring*fade);}'});
  scene.add(new THREE.Points(bubbleGeo,bubbleMat));

  // Quiet light shafts, behind the animals; all of this also passes through ASCII.
  const shafts=new THREE.Group();scene.add(shafts);
  for(let i=0;i<4;i++){
    const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
      uniforms:{time:{value:0},phase:{value:i}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 vUv;uniform float time,phase;void main(){float edge=pow(sin(vUv.x*3.14159),3.);float strength=edge*vUv.y*.048*(.8+.2*sin(time*.3+phase));gl_FragColor=vec4(.22,.58,.69,strength);}'});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.1,17),mat);mesh.position.set(-7+i*4.3,1,-4.5);mesh.rotation.z=-.20;shafts.add(mesh);
  }

  const sceneRoot=new THREE.Group();scene.add(sceneRoot);const random=rng(seed);
  const habitat=makeHabitat(random);sceneRoot.add(habitat.root);
  const colors=['#ee8358','#43c5b7','#d7b34b','#9583d5','#d56a9d','#84b45f'];
  const specs=[
    ['turtle',-.52,.22,.28,1.44],['jelly',.53,.40,.02,1.36],['ray',.095,-.32,-.24,1.49],
    ['clownfish',-.60,-.17,.25,.82],['angelfish',.56,-.08,-.12,.72],['reef',-.06,.43,-.17,.74],
    ['jelly',-.67,.46,-.55,.78],['reef',-.16,-.48,.15,.68],['clownfish',.69,.29,-.5,.61],
    ['angelfish',-.54,-.43,-.19,.60],['neon',.28,.12,-.45,.48],['neon',.40,.07,-.40,.43],
    ['neon',.25,.23,-.57,.43],['neon',.53,.17,-.63,.42],['jelly',.73,-.32,.02,.78],
    ['reef',-.23,-.26,-.55,.62],['clownfish',.35,-.57,.32,.56],['reef',-.75,.06,-.40,.52]
  ];
  const animals=specs.map(([kind,x,y,z,size],i)=>{
    const animal=kind==='turtle'?makeTurtle():kind==='ray'?makeRay():kind==='jelly'?makeJelly(i===1?'#e4a1cf':'#83c7dd'):makeFish(kind,colors[(i+generation)%colors.length]);
    animal.size=size;animal.start=[x+(random()-.5)*.07,y+(random()-.5)*.06,z];animal.phase=random()*Math.PI*2;animal.heading=x<0?0:Math.PI;
    animal.root.scale.setScalar(size);sceneRoot.add(animal.root);return animal;
  });
  const world=new FlowWorld(seed,animals.length,animals.map(a=>({id:a.kind,kind:a.kind,minSize:.10,maxSize:.13})));
  world.openingDuration=7;
  world.agents.forEach((agent,i)=>{
    const a=animals[i];agent.p=[a.start[0],-a.start[1]*1.45,a.start[2]];agent.v=[0,0,0];agent.heading=a.heading;
    agent.target=[agent.p[0]+(Math.cos(a.heading)>0?.35:-.35),agent.p[1]+(random()-.5)*.12,agent.p[2]+(random()-.5)*.3];agent.nextTurn=7+random()*6;
  });

  function resize(width, height) {
    horizontal=Math.min(12.1,5.2*width/height);const mobile=width<600;
    if(world)world.visibleCount=mobile?12:animals.length;
    for(let i=0;i<animals.length;i++){animals[i].root.visible=!mobile||i<12;animals[i].root.scale.setScalar(animals[i].size*(mobile?(i<3?.60:.63):1));}
    if(world&&narrowLayout!==mobile){
      // Portrait composition gets its own vertical rhythm instead of squeezing
      // the desktop school into the same band of water.
      const portrait=[[-.30,.43],[.45,.60],[.07,-.38],[.48,.02],[-.52,-.19],[-.48,.67],[-.60,.22],[.34,-.49],[-.48,-.48],[.61,-.23],[-.34,-.06],[.44,.26]];
      world.agents.forEach((agent,i)=>{const point=mobile&&portrait[i]?portrait[i]:animals[i].start;agent.p[0]=point[0];agent.p[1]=-point[1]*1.45;agent.v=[0,0,0];agent.target=[agent.p[0]+(Math.cos(agent.heading)>0?.30:-.30),agent.p[1],agent.p[2]];});
      narrowLayout=mobile;
    }
    if(habitat)habitat.root.scale.x=horizontal/8.6;
    floor.scale.x=Math.min(1,horizontal/8.6);shafts.scale.x=horizontal/8.6;
  }
  function update(time) {
    for(let i=0;i<animals.length;i++){
      const a=animals[i],agent=world.agents[i];if(!a.root.visible)continue;
      a.root.position.set(agent.p[0]*horizontal,-agent.p[1]*4.7,agent.p[2]*3.8);
      a.root.rotation.y=a.kind==='drift'?Math.sin(time*.12+a.phase)*.15:agent.heading;
      a.root.rotation.z=a.kind==='drift'?Math.sin(time*.27+a.phase)*.055:Math.atan2(-agent.v[1],Math.abs(agent.v[0])+.1)*.15;
      a.update(time+a.phase);
    }
    habitat.update(time);floorMat.uniforms.time.value=time;bubbleMat.uniforms.time.value=time;
    for(const shaft of shafts.children)shaft.material.uniforms.time.value=time;
  }
  return {scene, resize, update, step: dt => world.step(dt)};
}
