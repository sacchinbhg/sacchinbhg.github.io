import * as THREE from '../vendor/three/three.module.js';
import {sky, sun, ridges, water, bloom, flecks, rocks} from './scenery.mjs';
import {TAU} from './stage.mjs';

function frond(s, palm, height, length, angle, color) {
  const leaf=s.group(palm,0,height,0); leaf.rotation.y=angle;
  const end=[length,-length*.13,0];
  s.limb(leaf,[[0,0,0],[length*.43,length*.29,0],end],[.065,.042,.008],color);
  for(let i=1;i<9;i++){
    const u=i/10, x=length*u, y=length*(.29*Math.sin(Math.PI*u)-.13*u);
    const reach=length*.25*Math.sin(Math.PI*u);
    for(const side of [-1,1]){
      const blade=s.ball(leaf,[x+reach*.16,y-.015,side*reach*.45],[.064,.032,reach*.63],color);
      blade.rotation.y=side*.48;
    }
  }
}

function sauropod(s,parent, hide, spots) {
  const d=s.group(parent);
  s.ball(d,[0,1.05,0],[1.37,.70,.57],hide);
  const neck=s.group(d,.78,1.14,0);
  s.limb(neck,[[0,0,0],[.51,.43,0],[.83,1.26,0],[1.07,1.96,.04],[1.52,2.15,.08]],
    [.48,.36,.26,.17,.14],hide);
  s.ball(neck,[1.59,2.16,.08],[.35,.19,.20],hide);
  s.ball(neck,[1.77,2.09,.08],[.24,.10,.16],spots);
  for(const side of [-1,1]) s.ball(neck,[1.65,2.21,.08+side*.174],[.046,.043,.026],'#171d19');
  const tail=s.group(d,-.9,1.1,0);
  s.limb(tail,[[0,0,0],[-.65,.01,0],[-1.28,.13,-.10],[-2.22,.42,-.17],[-2.69,.66,-.03]],
    [.43,.29,.15,.069,.01],hide);
  for(let i=0;i<15;i++){
    const u=i/14,x=-1.23+u*2.35,y=1.05+.67*Math.sqrt(1-(x/1.37)**2);
    s.beam(d,[x,y-.056,0],[x-.069,y+.142,0],.088,.005,spots,6);
  }
  const legs=[];
  for(const side of [-1,1]) for(const x of [-.78,.72]){
    const leg=s.group(d,x,.97,side*.34);
    s.limb(leg,[[0,0,0],[-.09,-.42,.03],[.01,-.87,.06],[.08,-1.03,.07]],[.23,.21,.145,.14],hide);
    s.ball(leg,[.10,-1.02,.07],[.19,.12,.16],hide);legs.push(leg);
  }
  for(let i=0;i<8;i++){
    const x=-1.06+i*.27;
    s.ball(d,[x,1.36+.17*Math.sin(i*Math.PI/7),.40*Math.sin((i+1)*Math.PI/10)],[.105,.13,.09],spots);
  }
  return t=>{
    neck.rotation.z=.08*Math.sin(t*.45); tail.rotation.y=.19*Math.sin(t*.54);
    legs.forEach((l,i)=>{l.rotation.z=.055*Math.sin(t*.8+(i===0||i===3?0:Math.PI));});
  };
}

function pterosaur(s,anchor,phase) {
  const bird=s.group(anchor); bird.rotation.y=-.45; bird.rotation.z=.13;
  s.ball(bird,[0,0,0],[.32,.12,.15],'#cf9d68');
  s.beam(bird,[.24,.03,0],[.70,.02,0],.09,.01,'#e3b572');
  const wings=[];
  for(const side of [-1,1]){
    const wing=s.group(bird);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([.21,0,0, .12,.24,side*.55, -.12,.16,side*1.28, -.26,-.06,side*.54, -.27,-.05,0],3));
    geo.setIndex([0,1,3,1,2,3,0,3,4]);geo.computeVertexNormals();
    s.mesh(wing,geo,'#b78456',[0,0,0]);wings.push(wing);
  }
  s.animate(t=>{bird.position.set(.62*Math.sin(t*.19+phase),.24*Math.cos(t*.3+phase),0);
    wings.forEach((w,i)=>{w.rotation.x=(i?1:-1)*.31*Math.sin(t*1.8+phase);});});
}

export function dinosaurs(s) {
  s.light('#cfdeb4','#243c30','#fbe1a2','#142723');
  sky(s,'#bb8755','#e5b878','#1b4950');
  sun(s,-.64,4.4,1.88,'#ffdb88');
  ridges(s,-3.7,6.3,['#527867','#284e48'],-15);
  rocks(s,-3.58,.22,160,'#586948');
  s.scatter(s.scene,'pebble',950,(o,i)=>{
    o.position.set((s.random()-.5)*30,-3.46,(s.random()-.5)*9);
    o.scale.set(.066,s.random()*.47+.13,.035);o.rotation.z=Math.sin(i);
    return i%4?'#538448':'#b9b455';
  });
  s.terrain((x,z)=>-3.56+.15*Math.sin(x*.75-z*.3),['#213e32','#53653a']);
  for(const [x,z,h] of [[-.84,-10,3.8],[-.52,-14,3.1],[.64,-12,4.7],[.93,-13,4.2]]){
    const ridge=s.anchor(x,-3.55,z,1,[x,-3.55,.78]);
    s.ball(ridge,[0,0,0],[3.8,h,2.4],'#345647');
  }
  const parent=s.anchor(-.59,-3.46,1,1.12,[-.32,-3.42,.57]);
  parent.rotation.y=-.16;
  const adult=sauropod(s,parent,'#92ac78','#c9b577');
  const young=s.anchor(.57,-3.48,-.65,.68,[.66,-3.34,.56]);
  young.rotation.y=2.78;
  const calf=sauropod(s,young,'#b89c6a','#d1c28c');
  s.animate(t=>{adult(t);calf(t+2.1);});
  for(const [x,z,size] of [[-.82,1,1.15],[.82,-.8,1],[-.69,-5,.72],[.37,-6,.6]]){
    const tree=s.anchor(x,-3.62,z,size,[x,-3.62,.72]);
    s.cylinder(tree,[0,1.05,0],.15,.29,2.1,'#775f3d',10);
    for(let j=0;j<8;j++) frond(s,tree,2.1,1.12+.30*s.random(),j*TAU/8,j%2?'#719356':'#96aa60');
  }
  pterosaur(s,s.anchor(.48,3.17,-3,2.02,[.17,3.5,.83]),.4);
  pterosaur(s,s.anchor(-.19,4.25,-7,1.27,[-.53,5.1,.81]),2.8);
}

function penguin(s,parent,phase) {
  const p=s.group(parent);
  s.ball(p,[0,.70,0],[.34,.68,.33],'#364451');
  s.ball(p,[0,.67,.16],[.265,.49,.22],'#dddacb');
  s.ball(p,[0,1.29,.015],[.28,.28,.29],'#31414c');
  for(const side of [-1,1]){
    const flipper=s.ball(p,[side*.32,.67,-.015],[.094,.41,.13],'#46556a');
    flipper.rotation.z=side*.26;
    s.ball(p,[side*.125,.10,.19],[.14,.063,.22],'#c7975c');
    s.ball(p,[side*.145,1.31,.246],[.035,.038,.023],'#efe3c3');
  }
  s.beam(p,[0,1.22,.24],[0,1.19,.52],.096,.008,'#e6b164');
  s.animate(t=>{p.rotation.z=.045*Math.sin(t*1.5+phase);p.rotation.y=.22+.29*Math.sin(t*.32+phase);});
}

export function antarctica(s) {
  s.light('#c7edff','#24415f','#e0f7ff','#102330');
  sky(s,'#244460','#28596e','#090f21',.62);
  flecks(s,780,'#e4faff',-.39,.036);
  s.stars(380,'#9fbcc5');
  // Translucent curtains above the southern ice, brightest along the folded hem.
  for(let layer=0;layer<2;layer++){
    const geo=new THREE.PlaneGeometry(48,1,128,10),pos=geo.attributes.position,colors=[];
    const tint=new THREE.Color(layer?'#7f8eb8':'#63bd9a');
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),v=pos.getY(i)+.5;
      const wave=Math.sin(x*.20+layer*.85)+.33*Math.sin(x*.47);
      pos.setY(i,4.75+layer*.74+wave*.92+v*(2.3+.36*Math.sin(x*1.31)));
      colors.push(tint.r,tint.g,tint.b,(1-v)**2*(.26+.20*(.5+.5*Math.cos(x*2.45+wave))));
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
    const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false});
    const ribbon=s.mesh(s.scene,geo,mat,[0,0,-12-layer]);
    s.animate(t=>{ribbon.position.y=.14*Math.sin(t*.24+layer);ribbon.position.x=.42*Math.sin(t*.13+layer);});
  }
  water(s,-3.7,['#10354d','#256075']);
  ridges(s,-3.8,3.85,['#5886a3','#436682'],-13);
  for(const [x,z,h,w] of [[-.79,-6,5.2,3.15],[-.52,-10,3,2.85],[.73,-9,4.4,3.7],[.96,-6,2.7,2.6]]){
    const berg=s.anchor(x,-3.76,z,1,[x,-3.74,.75]);
    const flank=s.cylinder(berg,[0,h*.30,0],w*.65,w,h*.86,'#4c9fbd',6);
    flank.scale.z=.66;
    const crown=s.cylinder(berg,[-.12*w,h*.79,0],w*.19,w*.66,h*.43,'#c3e8e7',6);
    crown.rotation.z=.13;
    for(let i=0;i<9;i++){
      const a=i*TAU/9;
      const shard=s.cylinder(berg,[w*.7*Math.cos(a),.18*h,w*.46*Math.sin(a)],.045,.24*w,h*(.62+.45*s.random()),i%2?'#94d5d7':'#67adc6',5);
      shard.rotation.z=-.18*Math.cos(a);
    }
  }
  function floe(x,z,w,portrait){
    const p=s.anchor(x,-3.38,z,1,portrait);
    const ice=s.cylinder(p,[0,0,0],w,w*.77,.53,'#8bcbd4',9);ice.scale.z=.65;
    const snow=s.cylinder(p,[0,.28,0],w*.96,w,.15,'#dee9df',9);snow.scale.z=.65;
    return p;
  }
  const flock=floe(-.31,1.9,2.84,[-.14,-3.33,.77]);
  for(const [x,z,scale,phase] of [[-.86,.03,1.49,.2],[.42,.27,1.22,3],[1.3,-.16,.68,1.5]]){
    const parent=s.group(flock,x,.38,z);parent.scale.setScalar(scale);penguin(s,parent,phase);
  }
  const far=floe(.58,-1.6,1.55,[.60,-3.39,.54]);
  penguin(s,s.group(far,.16,.39,.05),2.6);
  for(let i=0;i<9;i++){
    const x=(s.random()-.5)*1.95,w=.25+s.random()*.51;
    floe(x,-3-s.random()*9,w,[x,-3.47,.62]);
  }
}

function camel(s,parent,phase) {
  const c=s.group(parent);
  const hide='#e1be8d', light='#f2d5a9';
  s.ball(c,[0,1.10,0],[.83,.41,.31],hide);
  s.ball(c,[-.11,1.43,0],[.38,.44,.26],hide);
  s.ball(c,[-.35,1.31,0],[.37,.21,.32],'#91594d');
  s.limb(c,[[.56,1.13,0],[.94,1.22,0],[1.04,1.59,0],[1.16,1.91,0]],[.26,.18,.135,.12],hide);
  s.ball(c,[1.22,1.95,0],[.26,.15,.14],hide);
  s.ball(c,[1.42,1.91,0],[.18,.086,.12],light);
  for(const side of [-1,1]){
    s.ball(c,[1.12,2.08,side*.067],[.046,.10,.038],hide);
    s.ball(c,[1.30,1.99,side*.121],[.025,.029,.013],'#49352c');
  }
  for(const side of [-1,1]){
    s.box(c,[-.24,1.19,side*.31],[.62,.47,.064],'#ad4837');
    for(let i=0;i<5;i++){
      const x=-.51+i*.13;
      s.box(c,[x,1.17,side*.35],[.051,.42,.024],i%2?'#57364c':'#fabc66');
      s.ball(c,[x,.91,side*.35],[.041,.062,.041],'#56b7b0');
    }
  }
  s.line(c,[[-.67,1.19,0],[-.88,.98,.04],[-.92,.73,.03]],.041,hide);
  const legs=[];
  for(const x of [-.49,.46]) for(const z of [-.19,.19]){
    const leg=s.group(c,x,1.05,z),bend=x<0?-.12:.09;
    s.limb(leg,[[0,0,0],[bend,-.48,0],[.02,-.92,0],[.09,-1.03,.02]],[.12,.082,.053,.055],hide);
    s.ball(leg,[.12,-1.01,.02],[.125,.046,.076],light);legs.push(leg);
  }
  s.animate(t=>{c.position.x=.36*Math.sin(t*.16+phase);
    legs.forEach((l,i)=>{l.rotation.z=.14*Math.sin(t*1.45+phase+(i===1||i===2?Math.PI:0));});});
}

export function dunes(s) {
  s.light('#f5c795','#764335','#ffd49a','#44282c');
  sky(s,'#cb7643','#de905f','#251936');
  ridges(s,-3.6,5.77,['#b86746','#8d4436'],-17);
  flecks(s,340,'#ffc570',.17,.024);
  const height=(x,z)=>-3.5+.12*Math.sin(x*.52+z*.44) + Math.max(0,-z-2)*.12*(1+.58*Math.sin(x*.28+z*.23));
  s.terrain(height,['#583643','#9d6247']);
  sun(s,.54,3.36,2.12,'#ffa45f',[.31,4.72,.85]);
  s.scatter(s.scene,'pebble',640,(o,i)=>{
    const x=(s.random()-.5)*24,z=(s.random()-.5)*10;
    o.position.set(x,height(x,z)+.04,z);o.rotation.y=.25*Math.cos(x*.8+z);
    o.scale.set(.06+s.random()*.31,.015,.023);
    return i%4?'#502431':'#d58d51';
  });
  for (const [x,z,k,phase,px] of [[-.54,.72,1.26,0,-.46],[-.16,-.28,.94,2,.05],[.26,-1.0,.94,4,.53]]) {
    const p=s.anchor(x,-3.45,z,k,[px,-3.47,.61]);p.rotation.y=-.18;camel(s,p,phase);
  }
  for(let i=0;i<15;i++){
    const x=(s.random()-.5)*25,z=(s.random()-.5)*9,p=s.group(s.scene,x,height(x,z),z);
    for(let j=0;j<4;j++){
      const a=j*2.4;
      s.beam(p,[0,0,0],[.2*Math.cos(a),.14+s.random()*.23,.17*Math.sin(a)],.023,.005,'#977a48');
    }
  }
}

export function marsh(s) {
  s.light('#a2beb1','#142d33','#e6c494','#112329');
  sky(s,'#405662','#426371','#0b1929');
  sun(s,.58,4.62,1.29,'#dddcb6',[.34,6.45,.8]);
  s.stars(380);
  ridges(s,-3.65,3.89,['#254544','#173235']);
  water(s,-3.5,['#143638','#29564e']);
  for(let i=0;i<11;i++){
    const x=(s.random()-.5)*19,z=(s.random()-.31)*5;
    const lily=bloom(s,s.scene,x,-3.28,z,.17+.21*s.random(),i%2?'#f59baf':'#ffe1be');
    lily.rotation.x=-1.15;
  }
  const bird=s.group(s.anchor(-.51,-3.46,.8,1.24,[-.32,-3.54,.61]));
  bird.rotation.y=-.19;
  for(const z of [-.19,.19]){
    const dx=z>0?.20:-.12;
    s.limb(bird,[[dx,.01,z],[dx-.06,.68,z],[dx+.17,1.32,z],[dx+.09,1.75,z]],[.039,.056,.056,.073],'#b8a267');
    for(const spread of [-.15,0,.14]) s.beam(bird,[dx,.03,z],[dx+.32,.024,z+spread],.022,.008,'#947f50');
  }
  const body=s.group(bird,0,1.91,0);
  s.ball(body,[-.13,0,0],[.78,.41,.37],'#c3c6b0').rotation.z=.24;
  for(const side of [-1,1]){
    const wing=s.ball(body,[-.28,.03,side*.22],[.70,.25,.18],'#7d999c');wing.rotation.z=.23;
    for(let j=0;j<5;j++) s.ball(body,[-.48-j*.07,.01-j*.055,side*.255],[.34,.055,.087],'#657f85').rotation.z=.2;
  }
  s.limb(body,[[.39,.10,0],[.62,.41,0],[.42,.83,0],[.53,1.26,0],[.9,1.41,0]],[.23,.19,.13,.117,.12],'#cdd1ba');
  s.ball(body,[.93,1.43,0],[.29,.16,.16],'#d4d7c0');
  s.beam(body,[1.11,1.41,0],[1.84,1.36,0],.105,.007,'#d8b15f');
  s.line(body,[[.99,1.48,.13],[.81,1.55,.12],[.50,1.46,.08],[.30,1.37,.07]],.033,'#435d65');
  s.ball(body,[1.04,1.46,.146],[.038,.04,.021],'#473e25');
  s.animate(t=>{body.rotation.z=.038*Math.sin(t*.43);});
  for(const [x,z,scale] of [[-.83,1,1.13],[.78,.1,1.12],[.48,-3,.72],[-.68,-4,.81]]){
    const stand=s.anchor(x,-3.53,z,scale,[x,-3.53,.80]);
    for(let i=0;i<13;i++){
      const dx=(s.random()-.5)*1.5,dz=(s.random()-.5)*.88,h=1.05+s.random()*1.95,lean=(s.random()-.5)*.34;
      s.beam(stand,[dx,0,dz],[dx+lean,h,dz],.038,.021,'#618251');
      s.ball(stand,[dx+lean,h,dz],[.071,.27,.069],'#b58b57');
      s.limb(stand,[[dx,0,dz],[dx-lean,.63,dz],[dx-lean*3,h*.80,dz+.07]],[.062,.077,.006],'#89a260');
    }
  }
  for(let i=0;i<26;i++){
    const pad=s.ball(s.scene,[(s.random()-.5)*17,-3.39,(s.random()-.45)*8],[.2+s.random()*.35,.025,.22],'#658858');
    pad.rotation.y=s.random()*TAU;
  }
  const lights=[];
  for(let i=0;i<64;i++){
    const x=(s.random()-.5)*19,y=-3+s.random()**1.6*6.9,z=(s.random()-.5)*6;
    const bug=s.ball(s.scene,[x,y,z],[.046,.046,.046],i%4?'#e5d565':'#a7cb70',true);
    lights.push({bug,x,y,z,p:s.random()*TAU});
  }
  s.animate(t=>{for(const {bug,x,y,z,p} of lights){
    bug.position.set(x+.38*Math.sin(t*.56+p),y+.21*Math.sin(t*.89+p),z+.22*Math.cos(t*.45+p));
    bug.scale.setScalar(.024+.040*(.5+.5*Math.sin(t*1.6+p))**2);
  }});
}
