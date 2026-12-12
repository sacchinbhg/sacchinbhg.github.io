import * as THREE from '../vendor/three/three.module.js';
import {surface} from '../aquarium/creatures.mjs';
import {TAU} from './stage.mjs';
import {sky, sun, water, ridges, rocks, gulls, flecks, bloom} from './scenery.mjs';

const {sin,cos,PI}=Math;

function coast(s) {
  s.light('#a9cadd','#203048','#ffdec2','#192838');
  sky(s,'#bd725b','#9fa3ca','#102446');
  ridges(s,-3.7,3.2,['#514859','#314358'],-14);
  water(s,-3.35,['#0e2c44','#2d6878'],'#ffcb95');
}

export function lighthouse(s) {
  coast(s);
  sun(s,.55,4.15,1.92,'#ffc280');
  gulls(s,.52,2.47,1.2);
  const cape=s.anchor(-.55,-3.35,0,1.12,[-.45,-3.35,.82]);
  s.scatter(cape,new THREE.DodecahedronGeometry(1),110,(o,i)=>{
    const a=i*2.4,r=s.random()**.5*3.6;
    o.position.set(cos(a)*r,.94-r*.32,sin(a)*r*.66);
    o.scale.set(.48+s.random(),.32+s.random()*.55,.73);o.rotation.set(a,i,0);
    return ['#2f3645','#535263','#706361'][i%3];
  });
  const tower=s.group(cape,0,1.22,0);
  for(let i=0;i<5;i++){
    s.cylinder(tower,[0,i*.91+.455,0],.91-.081*(i+1),.91-.081*i,.915,i%2?'#cf4637':'#f1dfc3');
    s.box(tower,[0,i*.91+.4,.89-.081*i],[.19,.39,.06],'#183142');
    s.box(tower,[0,i*.91+.4,.93-.081*i],[.105,.28,.022],'#ffca6b',true);
  }
  s.cylinder(tower,[0,4.6,0],.9,.72,.19,'#313a40');
  s.cylinder(tower,[0,5.1,0],.52,.52,.79,new THREE.MeshBasicMaterial({color:'#ffcc76'}));
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    s.beam(tower,[.83*cos(a),4.61,.83*sin(a)],[.83*cos(a),5.01,.83*sin(a)],.025,.024,'#d5b081');
    if(i%2) s.box(tower,[.54*cos(a),5.1,.54*sin(a)],[.074,.83,.074],'#212939');
  }
  s.ring(tower,[0,5.01,0],.83,.031,'#cda475').rotation.x=PI/2;
  s.cylinder(tower,[0,5.76,0],.08,.78,.54,'#953936',12);
  s.beam(tower,[0,5.93,0],[0,6.61,0],.065,.018,'#edcb80');
  const beam=s.group(tower,0,5.1,0);
  const light=new THREE.MeshBasicMaterial({color:'#ffb558',transparent:true,opacity:.085,depthWrite:false,blending:THREE.AdditiveBlending});
  s.cylinder(beam,[5,0,0],.19,1.44,10,light).rotation.z=PI/2;
  s.animate(t=>{beam.rotation.y=t*.48;});
}

function ship(s,p) {
  const hull=s.group(p), wood='#8d4a32', trim='#e2a05b';
  const points=[[-2.78,.74],[-1.96,.72],[-1.69,.48],[1.8,.49],[2.78,.76],[2.05,-.22],[-2.27,-.27]];
  const shape=new THREE.Shape(points.map(xy=>new THREE.Vector2(...xy)));
  s.mesh(hull,new THREE.ExtrudeGeometry(shape,{depth:.92,bevelThickness:.09,bevelSize:.07,bevelSegments:2}),wood,[0,0,-.46]);
  for(const side of [-1,1]){
    s.line(hull,[[-2.65,.55,.56*side],[-1.7,.34,.56*side],[1.75,.34,.56*side],[2.6,.56,.56*side]],.055,trim);
    for(let i=0;i<12;i++) s.ball(hull,[-2.09+i*.38,.13,.56*side],[.076,.07,.037],'#ffbd60',true);
  }
  s.beam(hull,[1.4,.51,0],[3.68,1.12,0],.086,.039,wood);
  for(const [x,h,w] of [[-1.58,3.37,1.15],[-.27,4.97,1.65],[1.31,4.06,1.32]]){
    s.beam(hull,[x,.5,0],[x,h+.47,0],.079,.033,trim);
    for(const side of [-1,1]) s.line(hull,[[x+side*.63,.48,.47],[x,h,.14],[x+side*.63,.48,-.47]],.022,'#c4a276');
    for(let j=0;j<3;j++){
      const width=w*(1-j*.13), height=(h-.96)/3, y=.95+height*j;
      const sail=surface((u,v)=>[(u-.5)*width*(1-v*.17)+.17*sin(v*PI),v*height-.11*sin(u*PI),
        .38*sin(v*PI)+.06*cos(9*PI*u)*sin(v*PI)],26,16);
      s.mesh(hull,sail,j===1?'#efd6a5':'#fff3d2',[x,y,.16]);
      s.box(hull,[x,y+height,.12],[width,.062,.081],wood);
    }
    s.beam(hull,[x,h+.29,0],[x-.78,h+.2,0],.165,.01,'#df5335',4);
  }
  s.line(hull,[[-2.68,.84,0],[-1.58,3.45,0],[-.27,5.12,0],[1.31,4.25,0],[3.63,1.1,0]],.022,'#c49a70');
  s.animate(t=>{hull.position.y=.09*sin(t);hull.rotation.z=.046*sin(.72*t);hull.rotation.x=.07*cos(t);});
}

export function sail(s) {
  coast(s);
  sun(s,-.47,4.52,2.23,'#ffb46f');
  gulls(s,-.45,2.37,1.4);
  const p=s.anchor(.46,-3.28,.4,1.25,[.06,-3.27,.53]);p.rotation.y=-.46;
  ship(s,p);
  ship(s,s.anchor(-.58,-3.35,-7,.53,[-.69,-3.33,.54]));
}

function depths(s) {
  s.light('#93dbff','#123555','#b9f8ff','#052438');
  sky(s,'#06192f','#105362','#165e72');
  flecks(s,900,'#78dbfa',.29,.032);
  s.terrain((x,z)=>-4.53+.34*sin(x+z*.41),['#0d2538','#1d475a']);
  ridges(s,-4.6,6,['#10394c','#174457']);
  rocks(s,-4.39,1,130,'#32616b');
  s.scatter(s.scene,'pebble',310,(o,i)=>{
    const h=.18+s.random()**2*1.34;
    o.position.set((i%2?1:-1)*(2.8+s.random()*10),-4.42+h*.47,(s.random()-.5)*6);
    o.scale.set(.076,h,.16);o.rotation.z=.43*cos(i);
    return i%3?'#258474':'#6eac64';
  });
}

export function submarine(s) {
  depths(s);
  const sub=s.group(s.anchor(-.34,-1.71,1,1.47,[0,-2.09,.62]));
  sub.rotation.y=-.25;
  s.ball(sub,[0,0,0],[2.54,.89,.91],'#e79b20');
  s.ball(sub,[1.81,.06,0],[.82,.68,.78],'#3d99ac');
  for(let i=0;i<5;i++){
    const x=-1.5+i*.7,z=.92*Math.sqrt(1-(x/2.54)**2);
    s.ring(sub,[x,.07,z],.232,.062,'#554542');
    s.ball(sub,[x,.07,z],[.21,.21,.066],'#59e2ec',true);
  }
  s.box(sub,[-.37,1,0],[1.04,.66,.87],'#d47a24');
  s.box(sub,[-.37,1.32,0],[1.18,.14,.99],'#a44b2a');
  for(let i=0;i<3;i++) s.box(sub,[-.69+.33*i,1.07,.44],[.22,.18,.04],'#ffe3a5',true);
  s.line(sub,[[-.48,1.32,0],[-.48,1.99,0],[-.32,2.12,0],[.04,2.12,0]],.105,'#e3ac43');
  s.cylinder(sub,[.03,2.12,0],.17,.17,.29,'#465969').rotation.z=PI/2;
  const prop=s.group(sub,-2.64,0,0);
  for(let i=0;i<4;i++){
    const blade=s.group(prop);blade.rotation.x=PI*i/2;
    s.ball(blade,[0,.34,0],[.09,.43,.14],'#d28441').rotation.y=.68;
  }
  s.beam(sub,[-2.1,0,0],[-2.88,0,0],.19,.1,'#8c6b42');
  const lamp=new THREE.MeshBasicMaterial({color:'#65e4ec',transparent:true,opacity:.10,depthWrite:false,blending:THREE.AdditiveBlending});
  s.cylinder(sub,[4.84,-.69,0],.1,1.24,5.34,lamp).rotation.z=1.36;
  s.ball(sub,[2.47,-.18,.11],[.16,.15,.23],'#ffefb2',true);
  s.animate(t=>{prop.rotation.x=t*4;sub.position.set(.61*sin(.31*t),.23*cos(.7*t),0);sub.rotation.z=.078*sin(.4*t);});
}

export function whales(s) {
  depths(s);
  for(const [x,y,z,k,p,phase] of [[-.31,2.47,0,1.64,[0,3.28,.41],0],[.41,-1.86,-.4,1.04,[.09,-1.76,.54],2]]){
    const body=s.group(s.anchor(x,y,z,k,p));body.rotation.y=-.26;
    const skin='#6aa7c2';
    s.limb(body,[[-2.88,.4,0],[-2.16,.13,0],[-.8,0,0],[.68,.03,0],[1.62,.04,0],[2.14,.15,0]],
      [.083,.25,.58,.81,.57,.08],skin);
    s.ball(body,[.89,-.23,.015],[1.18,.59,.68],'#bbd6cd');
    for(let i=0;i<8;i++){
      const x=.41+i*.18;
      s.line(body,[[x,-.29,.66-.41*(x-1)**2],[x-.26,-.63,.51-.29*(x-1)**2],[x-.46,-.79,.18]],.018,'#558497');
    }
    s.ball(body,[1.22,.06,.687],[.11,.106,.05],'#0b1723');
    s.ball(body,[1.24,.087,.731],[.033,.034,.01],'#fff2d9',true);
    s.beam(body,[-1.06,.37,0],[-1.48,.85,0],.25,.016,skin);
    const flukes=s.group(body,-2.79,.36,0);
    for(const side of [-1,1]){
      s.limb(flukes,[[0,0,0],[-.23,.14,.38*side],[-.55,.38,side*1.04]],[.13,.22,.014],skin);
      s.limb(body,[[.38,-.19,side*.47],[.04,-.56,side*.77],[-.81,-1.04,side*1.09]],[.15,.22,.036],'#39688c');
    }
    s.animate(t=>{
      body.position.set(.53*sin(t*.25+phase),.21*cos(t*.47+phase),0);
      body.rotation.z=.067*sin(t*.43+phase);
      flukes.rotation.z=.42*sin(t*1.2+phase);flukes.rotation.x=.84+.12*sin(t+phase);
    });
  }
}

export function koi(s) {
  s.light('#d3f4ce','#24433f','#ffe5ac','#0a2c33');
  sky(s,'#103033','#1d7777','#083038');
  flecks(s,420,'#95c89b',.115,.023);
  for(let i=0;i<3;i++){
    const [x,y,scale,dir]=[[-.43,2.48,1.45,1],[.53,-1.81,1.21,-1],[-.53,-3.64,.81,1]][i];
    const fish=s.group(s.anchor(x,y,0,scale,[x*.31,y+(i===0?.72:0),.6]));
    const geo=surface((u,v)=>{
      const r=sin(u*PI)**.63*(.75-.44*u);
      return [1.68-3.12*u,r*cos(TAU*v),r*sin(TAU*v)];
    },84,44);
    const pigment=[], pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      const a=pos.getX(j),b=pos.getY(j),c=pos.getZ(j),n=sin(5*a+3*b)+cos(4*c+7*b)+sin(8*c-2*a+i);
      pigment.push(...new THREE.Color(n>.48?'#f45222':n< -1.47?'#273041':i===1?'#ffbb35':'#ffeacb').toArray());
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(pigment,3));
    s.mesh(fish,geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}),[0,0,0]);
    const tail=s.group(fish,-1.32,0,0);
    for(const side of [-1,1]){
      s.ball(tail,[-.46,.26*side,0],[.68,.21,.09],'#f0874d').rotation.z=-side*.5;
      s.ball(fish,[.22,side*.59,0],[.5,.19,.085],'#e4a875').rotation.z=-side*.53;
      s.ball(fish,[1.22,side*.248,.27],[.087,.096,.064],'#1e2026');
      s.line(fish,[[1.46,side*.15,.02],[1.7,side*.26,.05],[1.67,side*.45,.09]],.021,'#f5d5a0');
    }
    s.animate(t=>{
      fish.rotation.z=(dir<0?PI:0)+.24*sin(t*.49+i)-.19;
      fish.position.set(.78*sin(t*.3+i),.28*cos(t*.52+i),0);tail.rotation.z=.34*sin(t*1.8+i);
    });
  }
  for(const [x,y,r] of [[-.81,-1.72,1.48],[.7,3.43,1.32],[.14,-4.23,.71],[-.27,4.87,.68],[.91,-.37,.76]]){
    const pad=s.anchor(x,y,-2,r,[x,y,.57]);
    s.mesh(pad,new THREE.CircleGeometry(1,56,.37,5.88),'#468657',[0,0,0]);
    for(let i=0;i<11;i++) s.beam(pad,[0,0,.015],[.92*cos(.44+i*.55),.92*sin(.44+i*.55),.01],.017,.003,'#83b55f');
    bloom(s,pad,-.29,.32,.19,.57,'#f695ad',13);
    bloom(s,pad,-.29,.32,.28,.37,'#ffeaca',8);
  }
}
