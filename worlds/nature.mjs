import * as THREE from '../vendor/three/three.module.js';
import {TAU} from './stage.mjs';
import {sky, sun, ridges, rocks, flecks, gulls, bloom} from './scenery.mjs';

const {sin,cos,PI}=Math;

export function galaxy(s) {
  s.light('#c5ceff','#26375d','#ffe8c9','#151124');
  sky(s,'#2f2245','#7c5176','#100b26');s.stars(1900);
  const disc=s.group(s.anchor(-.24,-1.32,0,1.0,[.11,2.71,.55]));
  disc.rotation.order='ZXY';
  const points=[],colors=[];
  for(let i=0;i<27000;i++){
    const r=.1+8.14*s.random()**1.35, spread=(s.random()+s.random()+s.random()-1.5);
    const a=(i%3)*TAU/3+1.7*Math.log(1+r)+spread*(.43+1.4/r);
    const z=(s.random()+s.random()-1)*(.31+1.28/(1+r));
    points.push(r*cos(a),r*sin(a),z);
    const c=new THREE.Color(r<1.65?'#ffe2a0':i%5===0?'#f78599':r<4.4?'#ffbca1':'#7bcaff');
    colors.push(...c.multiplyScalar(.36+s.random()*.9).toArray());
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const stars=new THREE.Points(geo,new THREE.PointsMaterial({size:.12,vertexColors:true,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  disc.add(stars);
  const clusters=s.scatter(disc,'speck',600,(o,i)=>{
    const j=Math.floor(s.random()*points.length/3)*3;
    o.position.fromArray(points,j);o.scale.setScalar(.022+s.random()*.048);
    return i%2?'#ffc957':'#addeff';
  },true);
  s.animate(t=>{disc.rotation.z=.47+.07*sin(.12*t);disc.rotation.x=-.96+.10*cos(.18*t);stars.rotation.z=clusters.rotation.z=t*.033;});
}

export function volcano(s) {
  s.light('#e99b85','#6c2529','#ff995e','#32121f');
  sky(s,'#ea4625','#ca3b24','#261025');flecks(s,1250,'#ff8340',.68,.036);
  ridges(s,-4,6.24,['#67252c','#351728']);
  s.terrain((x,z)=>-4+.14*sin(x+z),['#170f1d','#57202c']);rocks(s,-3.92,1,160,'#47202b');
  const cone=s.anchor(-.43,-4,-1,1.14,[0,-4,.94]);
  const geo=new THREE.CylinderGeometry(.86,5.74,5.72,120,44,true);
  const pos=geo.attributes.position, colors=[];
  for(let i=0;i<pos.count;i++){
    const a=Math.atan2(pos.getZ(i),pos.getX(i)),v=pos.getY(i)/5.72+.5;
    const flow=sin(9*a+1.25*sin(v*6+a)+.25*sin(27*v+a*7))+.18*cos(23*a+v*4);
    const r=1+.074*sin(21*a)+.042*cos(a*47)+.14*cos(v*TAU);
    pos.setXYZ(i,pos.getX(i)*r,pos.getY(i)+.127*sin(17*a),pos.getZ(i)*r);
    colors.push(...new THREE.Color(flow>.995-.21*v||v>.96?'#ffb235':flow>.85-.19*v?'#ed3615':flow>.65?'#812327':'#351a26').toArray());
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  s.mesh(cone,geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),[0,2.86,0]);
  const plume=new THREE.PointLight('#ff5624',19,8);plume.position.y=6.38;cone.add(plume);
  for(let i=0;i<62;i++){
    const a=s.random()*TAU,r=1.2+s.random()*3.62, speed=.24+s.random()*.23, phase=s.random();
    const ember=s.ball(cone,[0,0,0],[.049,.097,.049],i%2?'#ff7e10':'#ffed60',true);
    s.animate(t=>{
      const u=(t*speed+phase)%1;
      ember.position.set((.49+u*r)*cos(a),5.62+u*(9-12*u),(.49+u*r)*sin(a));
    });
  }
  for(let i=0;i<19;i++){
    const puff=s.ball(cone,[0,0,0],[.4,.4,.4],i%2?'#795151':'#594656');
    s.animate(t=>{
      const u=(t*.142+i/19)%1;
      puff.position.set(4.24*u*u+.39*sin(i*3),5.86+4.45*u,-.28-.25*cos(i));puff.scale.setScalar(.26+1.02*u);
    });
  }
  s.animate(t=>{plume.intensity=25+6*sin(3.71*t)+3*cos(5.1*t);});
}

function grassland(s) {
  s.light('#f4c48a','#653230','#ffdea5','#371e26');
  sky(s,'#f89a47','#dea15e','#492748');
  ridges(s,-3.84,4.65,['#964c38','#642e35']);
  s.terrain((x,z)=>-3.69+.085*sin(.5*x+z),['#4d2c20','#966133']);
  s.scatter(s.scene,'pebble',1950,(o,i)=>{
    o.position.set((s.random()-.5)*29,-3.66,(s.random()-.56)*11);o.scale.set(.03,.11+s.random()*.43,.06);
    o.rotation.z=.48*sin(i)+.15;return i%3?'#b58535':'#efb64a';
  });
}

export function arches(s) {
  grassland(s);sun(s,-.54,3.35,2.34,'#ffcd71');gulls(s,-.54,2.61);
  rocks(s,-3.68,1,150,'#8f3f26');
  const arch=s.anchor(.49,-3.73,-2,1.24,[.17,-3.7,.45]);
  for(let i=0;i<40;i++){
    const a=i*PI/39,x=2.78*cos(a),y=5.36*sin(a),r=1.16+.33*cos(2*a)+s.random()*.37;
    const stone=s.cylinder(arch,[x,y,0],r*.91,r,.72,['#cc5c2f','#ad472b','#dc7636','#9d3e2a'][i%4],9);
    stone.rotation.z=Math.atan2(2.78*sin(a),5.36*cos(a));stone.scale.z=1.43;
  }
  for(const [x,z,k] of [[-.71,.9,1.24],[-.35,-1,.76],[.81,1.45,.61]]){
    const cactus=s.anchor(x,-3.7,z,k,[x,-3.66,.74]);
    const green='#559254';
    s.ball(cactus,[0,1.63,0],[.257,1.97,.245],green);
    for(const side of [-1,1]){
      s.limb(cactus,[[0,1.32,0],[side*.61,1.46,0],[side*.79,1.77,0],[side*.79,2.62+side*.34,0]],
        [.178,.19,.168,.14],green);
      s.ball(cactus,[.79*side,2.62+side*.34,0],[.141,.159,.148],green);
    }
    for(let i=0;i<7;i++){
      const a=PI*i/6;
      s.line(cactus,[[.13*cos(a),.11,.13*sin(a)],[.254*cos(a),1.63,.254*sin(a)],[.074*cos(a),3.53,.074*sin(a)]],.018,'#adc061');
    }
    bloom(s,cactus,.02,3.61,.06,.22,'#ff632f');
  }
}

function elephant(s,p,phase) {
  const body=s.group(p), skin='#bfb1b4',shade='#6a6267';
  s.ball(body,[0,1.47,0],[1.51,1.08,.79],skin);
  s.line(body,[[-1.37,1.78,0],[-1.68,1.34,0],[-1.75,.66,.06]],.051,shade);
  for(const side of [-1,1]) for(const x of [-.95,.83]){
    const leg=s.group(body,x,1.41,side*.39);
    s.limb(leg,[[0,0,0],[x*.13,-.63,0],[.08,-1.35,0]],[.37,.267,.219],skin);
    s.ball(leg,[.13,-1.36,0],[.29,.152,.24],shade);
    for(let i=0;i<3;i++) s.ball(leg,[.24+.11*cos(i),-1.41,.16*sin(i)],[.068,.076,.08],'#e5bd89');
    s.animate(t=>{leg.rotation.z=.093*sin(t*1.42+phase+Math.sign(x)*side*PI/2);});
  }
  const head=s.group(body,1.28,1.93,0);
  s.ball(head,[0,0,0],[.83,.81,.72],skin);
  for(const side of [-1,1]){
    const ear=s.group(head,-.17,.12,side*.51);
    s.ball(ear,[-.35,-.09,side*.19],[.72,.83,.27],shade).rotation.z=-.32;
    s.ball(ear,[-.31,-.12,side*.27],[.63,.68,.22],'#bd8e7b');
    s.ball(head,[.52,.1,.52*side],[.073,.078,.053],'#201a22');
    s.limb(head,[[.49,-.29,side*.38],[.87,-.7,side*.42],[1.26,-.59,side*.47]],[.114,.073,.008],'#ffdfab');
    s.animate(t=>{ear.rotation.y=side*.18*sin(t*.93+phase);});
  }
  const trunk=s.group(head,.59,-.18,0);
  s.limb(trunk,[[0,0,0],[.26,-.42,0],[.37,-1.04,0],[.68,-1.28,.02],[1.02,-1.03,.03]],[.28,.21,.18,.13,.09],skin);
  s.animate(t=>{trunk.rotation.z=.25*sin(t*.78+phase);head.rotation.z=.056*cos(t*.74+phase);});
}

export function savanna(s) {
  grassland(s);sun(s,-.51,3.83,2.54,'#ffbf5d');gulls(s,-.52,3,1.14);
  const tree=s.anchor(.68,-3.67,-3,1.14,[.74,-3.67,.85]);
  s.limb(tree,[[0,0,0],[-.18,1.94,0],[.14,3.37,0],[-.07,4.69,0]],[.55,.32,.24,.06],'#643422');
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.81,y=5-.078*x*x;
    s.limb(tree,[[0,2.28,0],[x*.76,3.41,.24],[x,y,.11]],[.21,.14,.021],'#603527');
  }
  s.scatter(tree,'pebble',450,(o,i)=>{
    const x=(s.random()-.5)*8.72;
    o.position.set(x,5.34-.065*x*x+s.random()*.57,s.random()*2-1);
    o.scale.set(.64,.21+s.random()*.41,.55);
    return i%2?'#7d862d':'#395125';
  });
  elephant(s,s.anchor(-.51,-3.62,.4,1.34,[-.43,-3.64,.55]),0);
  elephant(s,s.anchor(.19,-3.62,1,.72,[.54,-3.65,.59]),2);
}

function meadow(s, daisies=false) {
  s.light('#d4e3c4','#304344','#ffe6b2','#112630');
  sky(s,'#376855','#6b965b','#072139');flecks(s,650,'#ffda7f',.2,.028);
  s.terrain(()=>-4.24,['#0e322a','#356539']);
  s.scatter(s.scene,'pebble',700,(o,i)=>{
    const h=.29+s.random()**2*1.63;
    o.position.set((s.random()-.5)*31,-4.31+h*.51,(s.random()-.74)*10);
    o.scale.set(.083,h,.19);o.rotation.z=sin(i)*.75;
    return i%2?'#387446':'#679649';
  });
  for(const [x,z,y,r] of [[-.84,-1,.76,.86],[-.59,.2,-1.47,1.09],[.55,-.7,1.57,1.41],[.81,1,-2.28,.93],[.22,1,-3.3,.61],[-.18,0,-3.72,.62]]){
    const stem=s.anchor(x,-4.27,z,1,[x,-4.27,.6]),h=y+4.27;
    s.limb(stem,[[0,0,0],[.26,.45*h,0],[-.12,h,0]],[.097,.065,.038],'#73a544');
    for(let i=0;i<4;i++) s.ball(stem,[.13+(i%2?-.39:.39),h*(.16+i*.17),0],[.69,.19,.15],'#639840').rotation.z=i%2?-.65:.52;
    const flower=bloom(s,stem,-.12,h,0,r,daisies?'#f8deb3':x<0?'#ff824c':'#ed5573',daisies?17:12);
    flower.rotation.set(-.4,-.47,0);
    s.animate(t=>{flower.rotation.z=.1*sin(.81*t+x);});
  }
}

export function hummingbird(s) {
  meadow(s);
  const bird=s.group(s.anchor(-.29,2.05,1,1.24,[-.12,2.77,.61]));
  s.ball(bird,[0,0,0],[1.05,.59,.53],'#20c7a5').rotation.z=.49;
  s.ball(bird,[.21,-.13,.14],[.75,.42,.43],'#b1d783').rotation.z=.49;
  s.ball(bird,[.68,.54,0],[.56,.52,.51],'#289474');
  s.ball(bird,[.86,.22,.1],[.34,.36,.38],'#d33159');
  s.ball(bird,[.91,.62,.43],[.133,.134,.073],'#101c29');
  s.ball(bird,[.95,.67,.49],[.043,.044,.03],'#ffffff',true);
  s.beam(bird,[1.04,.59,.064],[2.76,.21,.04],.082,.012,'#e9b863');
  for(let i=0;i<7;i++){
    const feather=s.ball(bird,[-1.19,-.51,i*.096-.3],[1.04,.12,.077],i%2?'#50a5c2':'#18607c');
    feather.rotation.z=.34+i*.069;
  }
  for(const side of [-1,1]){
    const wing=s.group(bird,-.36,.24,.31*side);
    for(let i=0;i<12;i++){
      const a=.35+.1*i,r=.89+.22*sin(i*.38);
      s.ball(wing,[-r*cos(a),r*sin(a),.038*i],[r*1.18,.149,.084],['#1b617b','#3c8da3','#7dbfb5'][i%3]).rotation.z=-a;
    }
    s.animate(t=>{wing.rotation.x=side*(.68+.69*sin(t*13.5));});
  }
  s.animate(t=>{bird.position.set(.4*sin(t*1.21),.18*cos(t*2.46),.32*cos(t));bird.rotation.z=-.15+.059*sin(t*2);});
}

export function monarchs(s) {
  meadow(s,true);
  for(const [x,y,k,phase] of [[-.46,2.37,1.37,0],[.44,3.62,.73,2],[.33,-1.86,.57,4]]){
    const insect=s.group(s.anchor(x,y,1,k,[x*.68,y+.48,.58]));
    insect.rotation.z=x*.78;
    s.ball(insect,[0,0,0],[.113,.74,.13],'#382631');
    for(const side of [-1,1]){
      s.line(insect,[[0,.56,0],[side*.11,.95,0],[side*.32,1.16,0]],.029,'#edc271');
      const wing=s.group(insect);
      for(const [cx,cy,r,h,angle] of [[.94,.55,1.21,.62,.61],[.77,-.47,.79,.66,-.46]]){
        const lobe=s.group(wing,side*cx,cy,0);lobe.rotation.z=side*angle;
        s.ball(lobe,[0,0,0],[r,h,.114],'#211c29');
        s.ball(lobe,[-side*.08,0,0],[r*.84,h*.84,.125],new THREE.MeshBasicMaterial({color:phase===4?'#49b3de':'#ff8329'}));
        for(let i=0;i<14;i++){
          const a=i*TAU/14;
          if(i%2) s.beam(lobe,[-side*.77*r,0,.132],[r*.84*cos(a),h*.84*sin(a),.124],.025,.016,'#382532');
          s.ball(lobe,[r*.91*cos(a),h*.91*sin(a),.065],[.057,.048,.029],'#ffedbc',true);
        }
      }
      s.animate(t=>{wing.rotation.y=side*(.54+.53*sin(3.61*t+phase));});
    }
    s.animate(t=>{insect.position.set(.41*cos(t*.72+phase),.28*sin(t*1.13+phase),0);});
  }
}
