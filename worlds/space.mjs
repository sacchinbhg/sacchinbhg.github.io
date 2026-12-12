import * as THREE from '../vendor/three/three.module.js';
import {sky, sun, ridges, rocks, flecks} from './scenery.mjs';
import {TAU} from './stage.mjs';

function mesas(s) {
  for (const [x,z,h,wide] of [[-.87,-8,3.7,3.4],[-.62,-10,2.3,2.8],[.65,-9,3.2,4.2],[.90,-7,4.5,2.8]]) {
    const mesa = s.anchor(x,-3.6,z,1,[x,-3.6,.78]);
    const strata = ['#743423','#a95331','#773c35','#c06b46'];
    let y = 0;
    strata.forEach((color,i) => {
      const layer = h * [.37,.33,.19,.11][i];
      const band = s.cylinder(mesa,[0,y+layer/2,0],wide*(.95-i*.13),wide*(1.2-i*.17),layer,color,9);
      band.scale.z = .53; y += layer;
    });
  }
}

export function mars(s) {
  s.light('#f0b997','#53252d','#ffcf99','#30161a');
  sky(s,'#a64a34','#c0724d','#1e1629');
  ridges(s,-3.7,4.1,['#994b37','#74322a'],-14);
  flecks(s,320,'#db925c',.09,.025);
  rocks(s,-3.61,.3,175,'#84352a');
  s.terrain((x,z) => -3.65 + .13*Math.sin(x*.8+z*.5) + .06*Math.cos(z*2), ['#34171c','#733624']);
  mesas(s);
  sun(s,.57,3.95,1.08,'#ffb475');
  s.stars(120,'#e0aa8d');
  const rover = s.group(s.anchor(-.48,-3.25,.4,1.44,[-.18,-3.5,.82]));
  rover.rotation.y = -.36;
  const body = s.box(rover,[0,1.05,0],[2.55,.58,1.44],'#c9aa84');
  s.box(body,[0,.57,0],[.93,.18,1.06],'#ece4c5');
  for (const side of [-1,1]) {
    const wing = s.group(rover,0,1.42,side*1.04);
    wing.rotation.x = side*.09;
    s.box(wing,[0,0,0],[2.37,.10,.69],'#ded3b8');
    for (let i=0;i<6;i++) s.box(wing,[i*.38-.95,.06,0],[.333,.04,.61],'#385779');
  }
  // Radiators, harness, suspension and a pair of instrument housings.
  for(const side of [-1,1]){
    for(let i=0;i<9;i++) s.box(rover,[-.94+.14*i,1.08,.73*side],[.06,.35,.04],'#503f35');
    s.line(rover,[[-1.09,.14,side*.87],[-.79,.7,side*.96],[.18,.18,side*.86],[.8,.72,side*.96],[1.1,.14,side*.87]],.048,'#d9a658');
    s.box(rover,[.76,1.06,.72*side],[.62,.36,.08],'#825638');
    for(const x of [.53,.72,.91]) s.ball(rover,[x,1.07,.78*side],[.044,.055,.04],'#fbdb85',true);
  }
  s.beam(rover,[-1,1.43,0],[-1.13,2.25,-.1],.04,.023,'#aea592');
  s.ball(rover,[-1.13,2.25,-.1],[.08,.08,.08],'#ff8a58',true);
  const wheels=[];
  for (const z of [-.87,.87]) for (const x of [-1.1,0,1.1]) {
    const wheel=s.group(rover,x,.14,z);
    wheels.push(wheel);
    s.beam(rover,[x,.20,z],[x*.66,.78,z*.67],.07,.09,'#b39a76');
    const tire=s.cylinder(wheel,[0,0,0],.42,.42,.29,'#3e3635',20);
    tire.rotation.x = Math.PI/2;
    const hub=s.cylinder(wheel,[0,0,Math.sign(z)*.16],.18,.18,.04,'#9e8665');
    hub.rotation.x = Math.PI/2;
    for (let i=0;i<9;i++) {
      const a=i*TAU/9;
      s.box(wheel,[Math.sin(a)*.38,Math.cos(a)*.38,0],[.10,.09,.32],'#786859').rotation.z=-a;
    }
  }
  s.beam(rover,[.62,1.37,0],[.62,2.43,0],.11,.09,'#ded6b6');
  const head=s.group(rover,.62,2.51,0);
  s.box(head,[0,0,0],[.76,.37,.49],'#dbd9bf');
  for(const x of [-.20,.20]) s.ball(head,[x,0,.25],[.12,.12,.045],'#203a4b');
  s.line(rover,[[1.1,.93,.32],[1.75,.63,.55],[1.98,.22,.59],[2.2,.32,.67]],.085,'#ccb68a');
  s.cylinder(rover,[-.7,1.73,.17],.37,.11,.16,'#d5c9af');
  for (let i=0;i<32;i++) {
    const x=(s.random()-.5)*24,z=(s.random()-.4)*12,r=.07+s.random()**2*.33;
    s.ball(s.scene,[x,-3.51,z],[r*1.5,r,r*.8],i%2?'#97472d':'#74382c');
  }
  s.animate(t => {
    rover.position.x=.63*Math.sin(t*.12); rover.rotation.z=.018*Math.sin(t*.62);
    head.rotation.y=.42*Math.sin(t*.32);
    for (const wheel of wheels) wheel.rotation.z=-1.5*Math.sin(t*.12);
  });
}

export function moon(s) {
  s.light('#c9d7e6','#292c43','#f5eff0','#131425');
  sky(s,'#18172d','#433d5d','#070c1b',.55);
  s.stars(790);
  ridges(s,-3.68,3.7,['#625569','#36354b']);
  rocks(s,-3.56,0,170,'#76717d');
  const craters = Array.from({length:43},()=>[(s.random()-.5)*29,(s.random()-.62)*24,.50+s.random()*1.3]);
  s.terrain((x,z)=>{
    let y=-3.55+.12*Math.sin(x*.64-z);
    for (const [cx,cz,r] of craters) {
      const d=Math.hypot(x-cx,z-cz)/r;
      if(d<1.5) y+=r*(.24*Math.exp(-((d-.95)**2)/.045)-.28*Math.max(0,1-d*d));
    }
    return y;
  },['#484451','#838292']);
  const lander=s.anchor(-.51,-3.53,.3,1.34,[-.14,-3.53,.77]);
  lander.rotation.y=.36;
  s.cylinder(lander,[0,.77,0],1,.79,.72,'#c99a43',8);
  s.cylinder(lander,[0,.24,0],.25,.42,.43,'#65575a');
  s.cylinder(lander,[0,1.55,0],.57,1,.9,'#d3d2c4',6);
  s.box(lander,[0,1.98,.06],[1.12,.63,.93],'#bcb8b6');
  for (const side of [-1,1]) {
    s.ball(lander,[side*.64,1.67,0],[.42,.49,.52],'#a8a2a0');
    const window=s.box(lander,[side*.29,2.11,.535],[.34,.27,.045],'#263744');
    window.rotation.z=side*.24;
  }
  for(let i=0;i<4;i++){
    const a=i*TAU/4+Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
    s.beam(lander,[dx*.80,.99,dz*.80],[dx*1.57,.12,dz*1.57],.055,.08,'#e5c27b');
    s.beam(lander,[dx*.74,.53,dz*.74],[dx*1.26,.46,dz*1.26],.04,.043,'#cbbda1');
    s.cylinder(lander,[dx*1.57,.085,dz*1.57],.16,.29,.12,'#c3aa67');
  }
  for (const x of [-.18,.18]) s.beam(lander,[x,.13,1.44],[x,1.62,.63],.027,.027,'#c7bd98');
  for(let i=0;i<7;i++) s.box(lander,[0,.21+i*.17,1.39-i*.092],[.37,.036,.053],'#cec4aa');
  s.beam(lander,[.21,2.27,0],[.39,2.91,0],.035,.026,'#ddd9c4');
  s.cylinder(lander,[.39,2.9,0],.25,.04,.14,'#cac9c1').rotation.z=-.37;

  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    s.beam(lander,[.82*Math.cos(a),.45,.82*Math.sin(a)],[Math.cos(a),1.1,Math.sin(a)],.031,.039,'#6a4835');
  }
  // Tracks lead to a surveyor with a mirrored visor and an oxygen pack.
  const surveyor=s.anchor(.44,-3.44,1.15,1.12,[.56,-3.4,.72]);
  surveyor.rotation.y=-.53;
  s.box(surveyor,[0,.75,-.19],[.52,.67,.29],'#948887');
  s.ball(surveyor,[0,.75,0],[.32,.41,.24],'#cfcbbd');
  for(const side of [-1,1]){
    s.beam(surveyor,[side*.14,.6,0],[side*.19,.1,0],.136,.115,'#cfcbbd');
    s.box(surveyor,[side*.19,.088,.045],[.22,.19,.35],'#948887');
    s.limb(surveyor,[[side*.25,.97,0],[side*.43,.76,.04],[side*.51,.73,.26]],[.137,.104,.09],'#e2dec9');
    s.ball(surveyor,[side*.51,.72,.27],[.092,.12,.09],'#8f827f');
  }
  s.ball(surveyor,[0,1.25,0],[.34,.35,.33],'#e2dec9');
  s.ball(surveyor,[0,1.25,.17],[.301,.266,.24],'#413130');
  s.ball(surveyor,[-.07,1.31,.21],[.224,.165,.203],'#c78e4c');
  s.box(surveyor,[0,.82,.23],[.32,.18,.06],'#665973');
  s.beam(surveyor,[.51,0,.28],[.51,1.52,.28],.023,.023,'#cab6a2');
  s.scatter(s.scene,'speck',32,(o,i)=>{
    o.position.set(i*.24-4,-3.42+.12*Math.sin((i*.24-4)*.64-1.72),1.72+(i%2)*.22);
    o.scale.set(.088,.019,.065);return '#3b3348';
  });
  const earth=s.group(s.anchor(.55,3.82,-9,1.45,[.32,5.5,.95]));
  const earthGeo=new THREE.SphereGeometry(1.05,100,62),colors=[];
  const water=new THREE.Color('#427dbc'),land=new THREE.Color('#85a488'),cloud=new THREE.Color('#dde0cb');
  const pos=earthGeo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const patch=Math.sin(x*4+z*3)+Math.cos(z*5-y*4)+Math.sin(y*8+x);
    const swirl=Math.sin(y*21+3*Math.sin(x*4+z*3));
    colors.push(...(swirl>.83||Math.abs(y)>.90?cloud:patch>.55?land:water).toArray());
  }
  earthGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  s.mesh(earth,earthGeo,new THREE.MeshStandardMaterial({vertexColors:true}),[0,0,0]);
  s.animate(t=>{earth.rotation.y=t*.055;});
}

export function saturn(s) {
  s.light('#dad0d5','#29253a','#ffd29a','#0c0b19'); sky(s,'#100f23','#564365','#0c1124',.6); s.stars(1650);
  const system=s.anchor(-.44,1.31,-1,1.09,[-.08,3.02,.60]);
  system.rotation.z=.28;
  const planet=s.group(system);
  const geo=new THREE.SphereGeometry(2.25,96,72),colors=[],pos=geo.attributes.position;
  const base=new THREE.Color('#94705f'),cream=new THREE.Color('#edce92'),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
    const t=.49+.24*Math.sin(y*8+.15*Math.sin(x*2+z))+.17*Math.sin(y*27)+.075*Math.sin(y*43);
    colors.push(...c.copy(base).lerp(cream,t).toArray());
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  s.mesh(planet,geo,new THREE.MeshStandardMaterial({vertexColors:true}),[0,0,0],[1,.91,1]);
  const rings=s.group(system);rings.rotation.x=-1.17;
  for(const [inner,outer,col] of [[2.62,2.96,'#786e76'],[2.99,3.33,'#b8a793'],[3.35,3.63,'#cfb88d'],[3.66,3.88,'#aa8d71'],[4.03,4.34,'#d6be96'],[4.4,4.53,'#9e8e85']]){
    s.mesh(rings,new THREE.RingGeometry(inner,outer,130),col,[0,0,0]);
  }
  s.scatter(rings,'speck',1900,(o,i)=>{
    const a=s.random()*TAU,r=2.54+s.random()*2.18;
    o.position.set(Math.cos(a)*r,Math.sin(a)*r,(s.random()-.5)*.13);
    o.scale.setScalar(.013+s.random()*.029);
    return i%4?'#c59e79':'#ffe2ac';
  });
  s.animate(t=>{rings.rotation.z=.033*t;});
  const moons=[];
  for(const [x,y,z,r,color] of [[.64,-2.15,0,.68,'#c89b63'],[.44,3.6,-5,.40,'#9eafb8'],[-.67,-3.3,-3,.24,'#abb2b5'],[.83,.92,-7,.16,'#baaa97']]){
    const body=s.ball(s.anchor(x,y,z,1,[x,y*.98,.72]),[0,0,0],[r,r,r],color);
    moons.push(body);
  }
  s.animate(t=>{planet.rotation.y=t*.12;moons.forEach((m,i)=>m.position.set(.55*Math.sin(t*.095+i),.22*Math.sin(t*.14+i),.5*Math.cos(t*.095+i)));});
}
