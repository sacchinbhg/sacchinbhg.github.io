import * as THREE from '../vendor/three/three.module.js';
import {TAU} from './stage.mjs';
import {sky, sun, ridges, pines, flecks, gulls, water} from './scenery.mjs';

const {sin,cos,PI}=Math;
const brass='#dc9952', ivory='#f8d68b', steel='#577480', iron='#293646';

export function railway(s) {
  s.light('#ced5ed','#4c3433','#ffc27a','#241e39');
  sky(s,'#ee7548','#c69387','#29254a');
  sun(s,.47,4.17,2.16,'#ffc962');
  ridges(s,-4.56,8,['#766179','#3e4059']);
  pines(s,-4.68,-5,4.38);
  water(s,-4.35,['#141b38','#3d4661']);
  const track=s.anchor(0,-2.71,1,1,[0,-2.71,.73]);
  s.box(track,[0,0,0],[58,.26,1.46],'#694449');
  s.scatter(track,'box',150,(o,i)=>{
    o.position.set(i*.38-28,.155,0);o.scale.set(.16,.105,1.61);return '#ba7951';
  });
  for(let x=-24;x<=24;x+=3){
    s.box(track,[x,-1.17,0],[.61,2.31,1.29],'#805451');
    for(const side of [-1,1]) s.beam(track,[x,-1.22,.45],[x+side*1.03,-.12,.45],.16,.16,'#ad805d',6);
  }
  const engine=s.group(track);
  s.cylinder(engine,[.37,1.26,0],.53,.53,3.05,'#427365',24).rotation.z=PI/2;
  for(let i=0;i<5;i++) s.cylinder(engine,[-.8+i*.65,1.26,0],.551,.551,.077,brass).rotation.z=PI/2;
  s.box(engine,[0,.79,0],[4.43,.28,1.18],'#af3930');
  s.box(engine,[-1.58,1.61,0],[1.24,1.62,1.21],'#ab3825');
  s.box(engine,[-1.61,2.48,0],[1.7,.19,1.49],iron);
  for(const x of [-1.85,-1.34]) s.box(engine,[x,1.94,.62],[.37,.61,.038],ivory,true);
  s.cylinder(engine,[1.42,1.95,0],.32,.17,.81,iron);
  s.cylinder(engine,[1.42,2.4,0],.37,.37,.14,brass);
  s.ball(engine,[.21,1.73,0],[.28,.32,.28],brass);
  s.ball(engine,[1.99,1.51,.19],[.17,.17,.17],'#ffecad',true);
  const wheels=[];
  for(let i=0;i<5;i++){
    const wheel=s.group(engine,i*.85-1.7,.63,.65);
    s.ring(wheel,[0,0,0],.366,.061,'#e8c190');
    s.ball(wheel,[0,0,0],[.14,.14,.1],'#cd462e');
    for(let k=0;k<5;k++) s.box(wheel,[0,0,0],[.7,.054,.052],brass).rotation.z=k*PI/5;
    wheels.push(wheel);
  }
  const rod=s.box(engine,[0,.63,.78],[3.45,.096,.09],'#d0b99d');
  for(let j=0;j<4;j++){
    const x=-4.21-j*3.73;
    s.box(engine,[x,1.27,0],[3.53,1.48,1.19],j%2?'#4e786e':'#934939');
    s.box(engine,[x,2.02,0],[3.66,.2,1.37],'#78635b');
    for(let i=0;i<6;i++) s.box(engine,[x-1.36+i*.54,1.49,.6],[.36,.54,.05],ivory,true);
    for(const dx of [-1.24,1.24]) s.ball(engine,[x+dx,.5,.4],[.31,.31,.21],iron);
  }
  const vapor=Array.from({length:22},(_,i)=>s.ball(engine,[0,0,0],[.2,.2,.2],i%3?'#aaa29e':'#dad3c9'));
  s.animate(t=>{
    engine.position.x=(t*1.04+26)%62-27;
    wheels.forEach(w=>{w.rotation.z=-t*2.54;});
    rod.position.set(.18*sin(t*2.54),.63+.18*cos(t*2.54),.78);
    vapor.forEach((p,i)=>{
      const u=(t*.14+i/vapor.length)%1;
      p.position.set(1.42-8*u,2.51+2.41*Math.sqrt(u)+.16*sin(i*2),.29*cos(i*2));
      p.scale.setScalar((.16+.72*u)*Math.min(1,(1-u)*5));
    });
  });
}

export function airship(s) {
  s.light('#c7dae2','#594044','#ffdb91','#352839');
  sky(s,'#ff8952','#e1a58b','#273966');
  sun(s,.59,3.93,2.18,'#ffca72',[.43,6.89,.61]);
  gulls(s,.56,1.69);
  ridges(s,-4.6,6.1,['#795373','#403851']);
  s.terrain((x,z)=>-4.51+.11*sin(x+z),['#1e2536','#414552']);
  pines(s,-4.5,-1,2.37);
  const craft=s.group(s.anchor(-.41,2.86,0,1.34,[0,3.46,.51]));
  const geo=new THREE.SphereGeometry(1,100,72),pos=geo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),a=Math.atan2(pos.getY(i),pos.getZ(i)), stripe=cos(14*a);
    const r=(1+.14*x)*(1+.017*stripe);
    pos.setXYZ(i,x*3.21,pos.getY(i)*r*1.17,pos.getZ(i)*r*1.17);
    const col=Math.abs(x)>.84||Math.abs(x+.57)<.037||Math.abs(x-.67)<.037?'#b94b34':stripe<-.92?'#754236':stripe>0?'#e4a456':'#fff1bd';
    colors.push(...new THREE.Color(col).toArray());
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  s.mesh(craft,geo,new THREE.MeshStandardMaterial({vertexColors:true}),[0,0,0]);
  for(let i=0;i<4;i++){
    const fin=s.group(craft,-2.67);fin.rotation.x=i*PI/2;
    s.box(fin,[-.22,.82,0],[.87,.91,.11],'#ce472e').rotation.z=.42;
  }
  for(const side of [-1,1]){
    for(let j=0;j<4;j++) s.beam(craft,[j*.63-.91,-1.43,side*.25],[j*1.1-1.62,-.66,side*.66],.025,.025,brass);
    const rotor=s.group(craft,-1.34,-1.55,side*.58);
    s.ball(rotor,[0,0,0],[.3,.15,.15],brass);
    s.box(rotor,[-.31,0,0],[.073,1.12,.13],'#dc9b65');
    s.animate(t=>{rotor.rotation.x=t*5;});
  }
  s.box(craft,[0,-1.62,0],[2.39,.54,.77],'#985033');
  s.box(craft,[0,-1.92,0],[2.1,.13,.71],brass);
  for(let i=0;i<7;i++) s.box(craft,[i*.315-.94,-1.56,.399],[.219,.25,.04],'#aff2ee',true);
  s.animate(t=>{craft.position.set(.67*sin(.24*t),.15*sin(.61*t),0);craft.rotation.set(.06,.23*sin(.27*t),.075+.04*sin(t*.6));});
}

function gear(s,p,r,teeth,color,rate) {
  const g=s.group(p);
  s.ring(g,[0,0,0],r*.88,r*.096,color);
  s.ring(g,[0,0,.03],r*.74,r*.028,ivory);
  s.cylinder(g,[0,0,0],r*.29,r*.29,r*.34,color).rotation.x=PI/2;
  s.ring(g,[0,0,.17*r],r*.16,r*.044,ivory);
  s.scatter(g,'box',teeth,(o,i)=>{
    const a=TAU*i/teeth;o.position.set(r*cos(a),r*sin(a),0);
    o.scale.set(r*.19,2.9*r/teeth,r*.145);o.rotation.z=a;return color;
  });
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    s.box(g,[r*.53*cos(a),r*.53*sin(a),0],[.63*r,.116*r,.13*r],color).rotation.z=a;
    s.ball(g,[r*.9*cos(a),r*.9*sin(a),.087*r],[.034*r,.034*r,.029*r],ivory);
  }
  s.animate(t=>{g.rotation.z=rate*t+(rate<0?PI/teeth:0);});
}
export function clockwork(s) {
  s.light('#ffebbf','#682f28','#ffc278','#221321');
  sky(s,'#311620','#884525','#201121');flecks(s,420,'#ffc65e',.061,.026);
  const watch=s.anchor(-.49,.95,0,1.1,[0,3.21,.5]);
  const face=s.cylinder(watch,[0,0,0],3,3,.65,'#532d26',64);
  face.rotation.x=PI/2;
  for(const r of [2.31,2.79,3.04]) s.ring(watch,[0,0,.34],r,r===3.04?.137:.05,brass);
  s.scatter(watch,'box',60,(o,i)=>{
    const a=i*TAU/60;o.position.set(2.54*cos(a),2.54*sin(a),.38);o.rotation.z=a;
    o.scale.set(i%5?.18:.41,i%5?.055:.112,.11);return ivory;
  });
  s.ring(watch,[0,3.56,0],.59,.152,brass);
  gear(s,s.group(watch,-.72,.08,.59),1.21,24,brass,.17);
  gear(s,s.group(watch,1.09,.08,.59),.6,12,steel,-.34);
  for(const [h,rate,color] of [[1.28,-.000145,ivory],[2,-.001745,ivory],[2.62,-TAU/60,'#fa4835']]){
    const hand=s.group(watch,0,0,1.01);
    s.beam(hand,[0,-.31,0],[0,h,0],.11,.027,color);
    s.animate(t=>{hand.rotation.z=(h===2?-.82:h===1.28?.91:2.7)+rate*t;});
  }
  s.ball(watch,[0,0,1.05],[.2,.2,.14],brass);
  const cluster=s.anchor(.59,-1.62,-1,1,[0,-2.58,.56]);
  gear(s,cluster,2.02,32,brass,.19);
  gear(s,s.group(cluster,0,3.03,0),1.01,16,steel,-.38);
  gear(s,s.group(cluster,-3.03,0,0),1.01,16,steel,-.38);
  gear(s,s.group(cluster,3.53,0,0),1.51,24,'#bc6049',-.19*32/24);
}

export function observatory(s) {
  s.light('#c8dafa','#3b3241','#ffcfaa','#14152d');
  sky(s,'#43538a','#756899','#0c1036');
  s.stars(1930);sun(s,-.58,4.73,1.31,'#d0eaff');
  ridges(s,-4.28,6.37,['#3b4468','#272a4d']);
  pines(s,-4.44,-5,3.26);
  s.terrain((x,z)=>-4.18+.12*sin(x+z),['#1a263f','#3b3953']);
  const dome=s.anchor(.59,-4.13,0,1.16,[.23,-4.18,.59]);
  s.cylinder(dome,[0,1.07,0],2.04,2.29,2.14,'#756778',24);
  for(let i=0;i<18;i++){
    const a=i*TAU/18;
    const frame=s.group(dome,2.17*sin(a),1.25,2.17*cos(a));frame.rotation.y=a;
    s.box(frame,[0,0,0],[.37,.73,.1],iron);
    s.box(frame,[0,0,.06],[.27,.58,.045],ivory,true);
  }
  const roof=s.group(dome,0,2.27,0);
  s.cylinder(roof,[0,0,0],2.34,2.34,.24,steel);
  for(let i=0;i<30;i++){
    const segment=new THREE.SphereGeometry(2.13,6,24,i*TAU/30,TAU/30-.013,0,PI/2);
    s.mesh(roof,segment,i===5||i===6||i===7||i===8?iron:i%2?'#8fa7bc':'#d2d8d3',[0,0,0]);
  }
  const scope=s.group(roof);scope.rotation.z=.63;
  s.cylinder(scope,[0,2.18,0],.4,.51,3.85,'#a3b0b5');
  for(const y of [2.37,2.86,3.79,4.18]) s.cylinder(scope,[0,y,0],.51,.51,.18,brass);
  s.cylinder(scope,[0,4.28,0],.43,.43,.09,'#1e3457');
  s.animate(t=>{roof.rotation.y=.34+.42*sin(t*.15);scope.rotation.z=.72+.18*sin(t*.21);});
}

export function station(s) {
  s.light('#d0efff','#303e70','#ffefd6','#10132b');
  sky(s,'#242443','#323166','#080f28');s.stars(1800);
  const planet=s.anchor(.31,-9.13,-7,1,[.24,-8.9,1]);
  const geo=new THREE.SphereGeometry(7.1,124,86),pos=geo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const t=sin(2*x+sin(y*4))+cos(3*z-x)+.4*sin(z*9+y*6);
    colors.push(...new THREE.Color(t>1.02?'#d5efff':t>.48?'#50abbd':'#1a5298').toArray());
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const globe=s.mesh(planet,geo,new THREE.MeshStandardMaterial({vertexColors:true}),[0,0,0]);
  const base=s.group(s.anchor(-.28,2.01,0,1.14,[0,3.29,.46]));
  for(const side of [-1,1]){
    s.beam(base,[0,0,0],[side*4.66,0,0],.106,.106,ivory);
    for(let panel=0;panel<3;panel++){
      const array=s.group(base,side*(1.69+panel*1.15),0,0);
      s.box(array,[0,0,0],[1.11,3.23,.079],'#e4ac58');
      s.scatter(array,'box',36,(o,i)=>{
        o.position.set((i%3-1)*.34,(Math.floor(i/3)-5.5)*.262,.053);
        o.scale.set(.314,.241,.058);return i%2?'#2661b7':'#4582b9';
      });
      s.animate(t=>{array.rotation.x=.31*sin(.18*t+panel*.21);});
    }
  }
  s.cylinder(base,[0,0,0],.54,.54,3.84,'#dde1d6');
  for(let j=0;j<8;j++) s.cylinder(base,[0,-1.67+j*.48,0],.574,.574,.086,j%3?steel:brass);
  s.cylinder(base,[0,2.1,0],.98,.21,.52,'#e7d8ba');
  s.ball(base,[0,-1.86,0],[.48,.59,.51],'#6f8399');
  s.cylinder(base,[0,.2,.75],.42,.42,1.6,'#ccd7e1').rotation.x=PI/2;
  s.ring(base,[0,.2,1.56],.37,.077,brass);
  s.ball(base,[0,.2,1.56],[.31,.31,.18],'#334877');
  s.animate(t=>{base.rotation.set(.25+.14*sin(.23*t),.36*cos(.21*t),.29+.067*sin(.32*t));globe.rotation.y=.023*t;});
}
