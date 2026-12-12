import * as THREE from '../vendor/three/three.module.js';
import {TAU} from './stage.mjs';
import {sky, sun, ridges, pines, water, rocks, flecks, gulls} from './scenery.mjs';

const {sin,cos,PI}=Math;
const wood='#874629', gold='#ecb156', lamp='#ffca72', roof='#3d3742', red='#db4127';

function sunset(s) {
  s.light('#e1c1bd','#432c3c','#ffd29a','#241f31');
  sky(s,'#ef7257','#d09781','#242042');
  ridges(s,-4,5.5,['#624463','#44334c']);
}

function hut(s,p,snow=false) {
  s.box(p,[0,1.12,0],[3.98,2.24,2.56],wood);
  for(let j=0;j<11;j++){
    s.box(p,[0,.18+.2*j,0],[4.12,.166,2.69],j%2?'#ae623a':'#a35131');
  }
  const gable=s.cylinder(p,[0,2.59,0],1.37,1.37,2.58,wood,3);
  gable.rotation.x=-PI/2;gable.scale.x=1.71;gable.scale.z=.72;
  for(const side of [-1,1]){
    const slope=s.group(p,side*1.23,2.86,0);slope.rotation.z=-side*.58;
    s.box(slope,[0,0,0],[3.07,.24,3.32],roof);
    s.box(slope,[0,.18,0],[3.09,.16,3.35],snow?'#d6effc':'#a24935');
    for(let i=0;i<12;i++){
      if(snow) s.beam(slope,[1.46*side,0,i*.284-1.56],[1.6*side,-.26-s.random()*.28,i*.284-1.56],.064,.004,'#a7cde0');
      else s.box(slope,[0,.29,i*.284-1.56],[3.13,.11,.08],wood);
    }
    const pane=s.group(p,side*1.25,1.16,1.38);
    s.box(pane,[0,0,0],[.93,1.21,.12],roof);
    for(const x of [-.195,.195]) for(const y of [-.26,.26]) s.box(pane,[x,y,.077],[.31,.44,.069],lamp,true);
  }
  s.box(p,[0,.89,1.39],[.85,1.81,.14],roof);
  s.ball(p,[.27,.89,1.49],[.065,.065,.065],gold);
  s.ring(p,[0,2.74,1.38],.284,.072,wood);
  s.ball(p,[0,2.74,1.35],[.26,.26,.06],lamp,true);
  s.box(p,[1.11,3.43,-.45],[.61,1.86,.61],'#894441');
  s.box(p,[1.11,4.32,-.45],[.75,.22,.75],roof);
}

export function cabin(s) {
  s.light('#bbd9ff','#302645','#ffd2a2','#17213a');
  sky(s,'#4b6b9d','#7395bd','#0e1e37');s.stars(560);
  sun(s,.52,4.38,1.49,'#c8ecff');ridges(s,-4,7,['#43587a','#284568']);
  pines(s,-3.69,-4,6,175);flecks(s,1300,'#e4f8ff',-.62,.043);
  s.terrain((x,z)=>-3.75+.17*cos(.7*x+z)+.12*sin(z),['#2a4766','#97b2c9']);
  const house=s.anchor(-.42,-3.71,.5,1.23,[0,-3.67,.71]);
  house.rotation.y=.32;hut(s,house,true);
  for(let j=0;j<19;j++){
    const puff=s.ball(house,[0,0,0],[.2,.2,.2],'#93a6be');
    s.animate(t=>{
      const u=(t*.1+j/19)%1;
      puff.position.set(1.12-3*u+.16*sin(13*u),4.34+3.43*u,-.45);
      puff.scale.setScalar((.14+u*.46)*Math.min(1,5*(1-u)));
    });
  }
  for(const x of [-.84,.7,.9]){
    const pine=s.anchor(x,-3.82,1.65,x===.7?.72:1,[x*1.18,-3.87,.59]);
    s.cylinder(pine,[0,1.29,0],.11,.26,2.69,wood);
    for(let i=0;i<6;i++){
      const y=1.53+.71*i,r=1.32-.154*i;
      s.cylinder(pine,[0,y,0],.042,r,1.82,'#195250',11);
      s.cylinder(pine,[0,y+.18,0],.01,r*.97,1.78,'#bed6e4',11);
    }
  }
}

function canopy(s,parent,x,y,r,palette) {
  s.scatter(parent,new THREE.IcosahedronGeometry(1),350,(o,i)=>{
    const a=s.random()*TAU,u=Math.sqrt(s.random()), h=r*(.04+s.random()*.144);
    o.position.set(x+r*u*cos(a),y+.6*r*u*sin(a),r*(s.random()-.42)*.67);
    o.scale.set(1.5*h,h,h);o.rotation.set(i,i*.77,i*1.72);
    return palette[i%palette.length];
  });
}
function tree(s,p,palette) {
  s.limb(p,[[0,0,0],[.26,1.65,0],[-.25,3.1,0],[.15,4.92,0],[.35,6.25,.13]],[.71,.45,.36,.22,.09],wood);
  for(const [x,y,r] of [[-2.11,4.28,1.45],[2.57,4.88,1.61],[-1.63,6.28,1.64],[.53,6.76,2.31]]){
    s.limb(p,[[0,y-2.29,0],[x*.39,y-.76,.1],[x*.75,y-.6,0],[x,y,0]],[.29,.17,.1,.03],wood);
    canopy(s,p,x,y,r,palette);
  }
}

export function treehouse(s) {
  s.light('#ffdda7','#234139','#ffd48c','#112727');
  sky(s,'#9d703f','#e7b666','#152e3c');sun(s,.53,4.33,1.6,'#ffe693');
  pines(s,-4,-8,6.16);flecks(s,460,'#f7de84',.15,.038);
  s.terrain((x,z)=>-3.97+.25*cos(x-z),['#1d3b2f','#556335']);
  rocks(s,-3.93,1,80,'#496738');
  const home=s.anchor(-.46,-3.93,0,1.13,[-.21,-3.93,.69]);
  tree(s,home,['#406932','#689331','#a0ad3b','#d29731']);
  const nest=s.group(home,0,2.47,.66);nest.scale.setScalar(.65);
  hut(s,nest);
  s.box(home,[0,2.37,.85],[3.52,.21,2.48],wood);
  for(let i=0;i<12;i++) s.box(home,[-.93,2.31-i*.214,2.04+i*.02],[.62,.066,.11],gold);
  for(const x of [-1.22,-.64]) s.beam(home,[x,2.45,2.02],[x,-.14,2.29],.047,.047,wood);
  for(let i=0;i<39;i++){
    const x=1.61+i*.38,y=2.39-.84*sin(i/38*PI);
    s.box(home,[x,y,.84],[.32,.11,.92],'#b5743a');
    if(i%2===0) s.box(home,[x,y+.39,1.22],[.059,.87,.063],wood);
    s.box(home,[x,y+.79,1.22],[.41,.045,.069],gold);
  }
}

export function shrine(s) {
  sunset(s);sun(s,-.38,4.36,1.94,'#ffdf8d');
  water(s,-3.65,['#1a3143','#984a59'],'#ffb074');
  flecks(s,760,'#ffb0b9',-.36,.051);
  const cherry=s.anchor(-.78,-3.7,-.44,1.17,[-.98,-3.65,.79]);
  tree(s,cherry,['#f198a4','#d55879','#ffcfba','#b83d5c']);
  const gate=s.anchor(.48,-3.64,.51,1.12,[.15,-3.61,.51]);
  gate.rotation.y=-.17;
  for(const side of [-1,1]){
    const x=side*1.84;
    s.beam(gate,[x,0,0],[x*.86,5.28,0],.24,.17,red);
    s.cylinder(gate,[x,.36,0],.29,.34,.92,roof);
    s.box(gate,[x*.86,5.11,0],[.68,.19,.69],gold);
    const light=s.group(gate,side*2.31,4.07,0);
    s.box(light,[0,-.33,0],[.041,.71,.041],wood);
    s.ball(light,[0,-.79,0],[.27,.41,.27],lamp,true);
    for(const y of [-1.16,-.42]) s.cylinder(light,[0,y,0],.19,.19,.105,roof);
    s.animate(t=>{light.rotation.z=side*.12*sin(t*1.2);});
  }
  s.box(gate,[0,4.18,0],[5.34,.24,.39],red);
  s.box(gate,[0,4.71,0],[.54,.9,.39],gold);
  for(let i=0;i<25;i++){
    const x=(i-12)*.26,y=5.36+.46*(x/3.12)**4;
    s.box(gate,[x,y,0],[.29,.28,.62],red);
    s.box(gate,[x,y+.21,0],[.29,.23,.94],roof);
  }
}

export function windmills(s) {
  sunset(s);sun(s,.38,4.79,1.4,'#ffda8b');gulls(s,.52,3.05);
  const field=(x,z)=>-3.42+.16*sin(x*.57+z*.42);
  s.terrain(field,['#28472c','#648347']);
  s.scatter(s.scene,'pebble',3200,(o,i)=>{
    const x=(s.random()-.5)*31,z=-6+s.random()*12;
    o.position.set(x,field(x,z)+.11+s.random()*.3,z);o.rotation.z=.37*sin(i);
    o.scale.set(.093,.159,.117);
    return ['#e13548','#fd6d3d','#ffc351','#f6c6b3','#c55a83'][Math.floor((z+9+.36*x+10)*1.2)%5];
  });
  for(const [x,z,k] of [[-.51,0,1.09],[.56,-4,.77],[.84,-8,.51]]){
    const mill=s.anchor(x,-3.49,z,k,[x*.89,-3.48,.44]);
    s.cylinder(mill,[0,2,0],.84,1.39,4,'#e8c892',14);
    s.cylinder(mill,[0,4.54,0],.12,1.26,1.26,'#ad3c29',14);
    s.box(mill,[0,.8,1.33],[.76,1.51,.16],wood);
    for(let i=0;i<9;i++){
      const a=i*TAU/9;
      s.box(mill,[1.13*sin(a),2.13,1.13*cos(a)],[.37,.68,.12],roof).rotation.y=a;
    }
    const rotor=s.group(mill,0,4.14,1.27);
    s.ball(rotor,[0,0,.08],[.29,.29,.25],gold);
    for(let j=0;j<4;j++){
      const blade=s.group(rotor);blade.rotation.z=j*PI/2;
      s.box(blade,[0,1.56,0],[.116,3.12,.16],wood);
      s.box(blade,[.32,1.93,0],[.58,2.39,.066],'#ebdbad');
      for(let k=0;k<10;k++) s.box(blade,[.32,.8+.25*k,.052],[.61,.04,.044],wood);
    }
    s.animate(t=>{rotor.rotation.z=.62+t*.31/k;});
  }
}

export function temple(s) {
  sunset(s);s.stars(490);sun(s,-.51,4.25,1.37,'#ffe190');
  water(s,-3.91,['#162b38','#5a4742'],'#ffbc6b');
  for(let i=0;i<6;i++) s.box(s.scene,[0,-3.91+i*.2,-2-i*.45],[48,.22,3.1],'#976453');
  s.scatter(s.scene,'box',76,(o,i)=>{
    o.position.set(-22+i*.59,-2,-3.41);o.scale.set(.16,1.74,.33);
    return ['#bf422f','#dbac7a'][i%2];
  });
  s.box(s.scene,[0,-1.12,-3.47],[46,.31,1.51],wood);
  for(const [x,z,k] of [[.49,-2,1.14],[-.52,-4,.6]]){
    const tower=s.anchor(x,-2.88,z,k,[x*.73,-2.89,.357]);
    tower.rotation.y=-.24;
    s.box(tower,[0,1,0],[4.08,2.1,2.65],'#c07a4c');
    s.box(tower,[0,.92,1.32],[1.26,1.91,.14],roof);
    for(let j=0;j<8;j++){
      const y=2.06+.59*j,w=4.66-.32*j;
      s.box(tower,[0,y,0],[w,.19,w*.68],j%2?'#33a193':'#cb4636');
      s.box(tower,[0,y+.13,0],[w+.11,.08,w*.68],gold);
      s.box(tower,[0,y+.34,0],[w-.38,.45,w*.61],'#87474d');
      s.scatter(tower,'pebble',13-j,(o,i)=>{
        o.position.set((i/(12-j)-.5)*(w-.42),y+.37,w*.32);
        o.scale.set(.14,.235,.14);return ['#ef937a','#49a9a8','#f3c256','#6998cd'][(i+j)%4];
      });
    }
    s.cylinder(tower,[0,6.95,0],.38,.38,2.46,'#ce6942').rotation.z=PI/2;
    for(let i=-3;i<=3;i++) s.ball(tower,[i*.31,7.42,0],[.129,.239,.129],gold);
  }
  for(let j=0;j<33;j++){
    const boat=s.group(s.scene,(s.random()-.5)*23,-3.82,.13+s.random()*4.43);
    s.ball(boat,[0,0,0],[.22,.052,.16],wood);
    s.ball(boat,[0,.12,0],[.064,.13,.064],lamp,true);
    s.animate(t=>{boat.position.y=-3.81+.043*sin(t+j);boat.rotation.z=.12*cos(t*2+j);});
  }
}

export function lanterns(s) {
  s.light('#9c86b9','#431e34','#ffb167','#1b1229');
  sky(s,'#a53736','#ae6157','#190f29');s.stars(580);
  ridges(s,-3.81,5.52,['#512b48','#321d3e']);water(s,-3.82,['#20172f','#673342'],'#ed8744');
  const arch=s.group(s.scene,0,-3.83,-3);
  for(let i=-40;i<=40;i++){
    const x=i*.45,y=1.89-.039*x*x;
    if(y<-.5)continue;
    s.box(arch,[x,y,0],[.51,.58,1.82],'#ad5641');
    s.box(arch,[x,y+.94,.8],[.51,.087,.094],gold);
    if(i%3===0) s.ball(arch,[x,y+.99,.8],[.1,.144,.1],lamp,true);
    if(i%2===0) s.box(arch,[x,y+.62,.8],[.094,.73,.094],wood);
  }
  for(let j=0;j<71;j++){
    const x=j<2?[-.59,.68][j]:s.random()*2.25-1.125;
    const k=j<2?1.56:.24+s.random()*.6;
    const p=s.group(s.anchor(x,0,j<2?2:-1-s.random()*11,k,[x*.85,0,.68]));
    s.cylinder(p,[0,0,0],.44,.34,1.02,j%3?'#ee5424':'#f5a035',8);
    s.ball(p,[0,-.27,0],[.41,.34,.41],lamp,true);
    for(const y of [-.5,.53]) s.cylinder(p,[0,y,0],y<0?.36:.46,y<0?.36:.46,.07,wood,8);
    if(j<2){
      for(let i=0;i<8;i++){
        const a=i*TAU/8;
        s.beam(p,[.35*sin(a),-.48,.35*cos(a)],[.45*sin(a),.51,.45*cos(a)],.016,.019,gold);
      }
      s.ball(p,[0,-.56,0],[.081,.21,.081],'#ff9d34',true);
    }
    const offset=j<2?[5.42,3.83][j]:s.random()*14;
    s.animate(t=>{
      const u=(offset+t*(.26+.038*(j%5)))%14;
      p.position.set(.39*sin(t*.48+j),u-3.7,0);p.rotation.z=.12*sin(t*.67+j);
      p.scale.setScalar(Math.min(1,u*.76,(14-u)*1.33));
    });
  }
}
