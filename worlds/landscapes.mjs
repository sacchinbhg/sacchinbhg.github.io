import * as THREE from '../vendor/three/three.module.js';
import {sky, sun, ridges, pines, flecks, rocks, gulls} from './scenery.mjs';
import {TAU} from './stage.mjs';

function mushroom(s,parent,h,r,capColor,spotted) {
  const cap=s.group(parent,-.13,h,0);
  cap.rotation.z=.09;
  s.limb(parent,[[0,0,0],[.12,h*.27,0],[.05,h*.61,.04],[-.13,h,.0]],
    [r*.23,r*.17,r*.13,r*.12],'#ceb59a');
  const points=[];
  for(let j=0;j<=24;j++){
    const a=j*Math.PI/48;
    points.push(new THREE.Vector2(.004+r*Math.sin(a),r*.65*Math.cos(a)**1.6));
  }
  s.mesh(cap,new THREE.LatheGeometry(points,56),capColor,[0,0,0]);
  s.ball(cap,[0,-.022,0],[r,.12*r,r],'#e5ba97');
  for(let j=0;j<28;j++){
    const a=j*TAU/28,dx=Math.cos(a),dz=Math.sin(a);
    s.line(cap,[[dx*r*.16,-.102*r,dz*r*.16],[dx*r*.60,-.109*r,dz*r*.6],[dx*r*.94,-.053*r,dz*r*.94]],.012*r,'#ae846e');
  }
  if(spotted) for(let i=0;i<29;i++){
    const a=i*2.39996,dist=r*Math.sqrt((i+.6)/30)*.96;
    const y=r*.65*(1-(dist/r)**2)**.8,rad=(.065+.047*s.random())*r;
    const spot=s.ball(cap,[Math.cos(a)*dist,y+.006,Math.sin(a)*dist],[rad,.027*r,rad*.87],'#f2d6b0');
    const normal=new THREE.Vector3(Math.cos(a)*dist/r,.9,Math.sin(a)*dist/r).normalize();
    spot.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);
  }
}

export function mushrooms(s) {
  s.light('#d0abbd','#39322f','#ffd1a8','#231522');
  sky(s,'#75413e','#a86e63','#161022');
  pines(s,-4,-10,9);
  flecks(s,630,'#ffc981',.24,.033);
  rocks(s,-3.6,.7,125,'#516a3b');
  // In the undergrowth, slender grass, curled fiddleheads and lit pin mushrooms.
  s.scatter(s.scene,'pebble',850,(o,i)=>{
    const h=.08+s.random()**2*.48;
    o.position.set((s.random()-.5)*22,-3.58+h*.45,(s.random()-.5)*8);
    o.scale.set(.042,h,.06);o.rotation.z=Math.sin(i)*.59;
    return i%3?'#568652':'#94ad61';
  });
  for(const x of [-.91,-.28,.35,.89]){
    const clump=s.anchor(x,-3.47,1.32);
    for(let k=0;k<4;k++){
      const h=.42+s.random()*.67;
      s.beam(clump,[k*.23,0,0],[k*.27,h,0],.04,.021,'#cba785');
      s.ball(clump,[k*.27,h,0],[.17,.135,.16],'#ffad60',true);
    }
    const curl=Array.from({length:20},(_,i)=>[.15+.22*Math.cos(i*.38)*(1-i/25),1.53+.25*Math.sin(i*.38)*(1-i/25),0]);
    s.line(clump,[[0,0,0],[.13,.71,0],[.33,1.15,0],...curl],.041,'#adc75e');
  }
  s.terrain((x,z)=>-3.65+.16*Math.sin(z*.81+x*.42),['#312b2e','#544338']);
  for(const [x,z,h,r,col,spots,px] of [[-.51,.55,4.65,1.83,'#d97469',true,-.45],
    [-.70,-1,2.28,1.15,'#a94c54',true,-.76],[.61,-.4,3.35,1.42,'#a387b2',false,.55],
    [.43,.95,1.42,.80,'#b98955',false,.29],[.76,1.4,1.04,.62,'#af6950',true,.81]]){
    const cluster=s.anchor(x,-3.50,z,1,[px,-3.50,.59]);
    mushroom(s,cluster,h,r,col,spots);
  }
  for(let i=0;i<17;i++){
    const x=(s.random()-.5)*25,z=(s.random()-.6)*11,r=.18+s.random()*.33;
    s.ball(s.scene,[x,-3.55,z],[r*2.2,r,r*1.3],'#677750');
  }
  const spores=[];
  for(let i=0;i<70;i++){
    const x=(s.random()-.5)*24,y=(s.random()-.5)*10,z=(s.random()-.5)*10;
    const spore=s.ball(s.scene,[x,y,z],[.039,.049,.039],i%3?'#c19b70':'#e1bb98',true);
    spores.push({spore,x,y,p:s.random()*TAU});
  }
  s.animate(t=>{for(const {spore,x,y,p} of spores){
    spore.position.x=x+.32*Math.sin(t*.21+p);
    spore.position.y=-3.6+((y+9+t*.13)%9.6);
  }});
}

function peak(s,parent,h,w) {
  const sides=14, verts=[], colors=[];
  const pigment=['#293e50','#526775','#8296a0','#e2e2cf'].map(c=>new THREE.Color(c));
  const outline=Array.from({length:sides},()=>.79+s.random()*.33);
  const snow=outline.map(()=>.54+s.random()*.20);
  const offsets=[[0,0],[.02,-.02],[.12,-.05],[.20,-.08]];
  function point(tier,j) {
    const level=[0,.40,snow[j],1][tier],a=j*TAU/sides,r=w*(1-level)*outline[j];
    return [w*offsets[tier][0]+r*Math.cos(a),h*level,w*offsets[tier][1]+.7*r*Math.sin(a)];
  }
  function face(a,b,c,color) {
    verts.push(...a,...b,...c);
    for(let k=0;k<3;k++)colors.push(...color.toArray());
  }
  for(let i=0;i<sides;i++) for(let level=0;level<3;level++){
    const j=(i+1)%sides, p=point(level,i),q=point(level,j),r=point(level+1,i),v=point(level+1,j);
    const color=pigment[level===2?3:level+(i%3===0?1:0)];
    face(p,r,q,color); if(level<2)face(q,r,v,color);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3)); geo.computeVertexNormals();
  s.mesh(parent,geo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}),[0,0,0]);
}

function balloon(s,anchor,colors,phase) {
  const basket=s.group(anchor),radius=1.08;
  const g=new THREE.SphereGeometry(1,64,42),pos=g.attributes.position,uv=g.attributes.uv,vertexColors=[];
  const pigments=colors.map(c=>new THREE.Color(c));
  for(let i=0;i<pos.count;i++){
    const u=uv.getX(i),y=pos.getY(i),angle=u*TAU;
    const gore=1+.028*Math.cos(angle*12),taper=.85+.24*y;
    pos.setXYZ(i,pos.getX(i)*radius*taper*gore,y*1.20+.38,pos.getZ(i)*radius*taper*gore);
    const seam=THREE.MathUtils.euclideanModulo(Math.floor(u*12+.0001),12), stripe=Math.abs(y-.22)<.11||Math.abs(y+.48)<.038;
    const col=stripe?pigments[2]:pigments[seam%2];
    vertexColors.push(...col.toArray());
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(vertexColors,3));g.computeVertexNormals();
  s.mesh(basket,g,new THREE.MeshStandardMaterial({vertexColors:true}),[0,0,0]);
  s.cylinder(basket,[0,-.77,0],.245,.19,.12,colors[1]);
  for(const x of [-.14,.14]) for(const z of [-.12,.12]) s.beam(basket,[x,-1.21,z],[x*1.5,-.80,z*1.4],.018,.016,'#d2b79a');
  s.box(basket,[0,-1.32,0],[.38,.23,.30],'#bc936d');
  s.box(basket,[0,-1.225,0],[.415,.05,.33],'#ebc7a1');
  s.animate(t=>{basket.position.x=.31*Math.sin(t*.13+phase);basket.position.y=.25*Math.sin(t*.28+phase);basket.rotation.z=.04*Math.sin(t*.34+phase);});
}

export function balloons(s) {
  s.light('#dbe2ea','#485775','#ffe5c2','#1d2639');
  sky(s,'#c0745b','#a5b0bd','#18243e');
  sun(s,-.15,4.55,1.08,'#ffa75e',[.56,7.98,.81]);
  gulls(s,.75,4.22,.86);
  ridges(s,-4.62,7,['#38405e','#333e50'],-16);
  pines(s,-4.62,-3,2.57);
  pines(s,-4.62,.42,1.45,82);
  s.terrain((x,z)=>-4.55+.23*Math.sin(.6*x+.5*z),['#273c4b','#375058']);
  for(const [x,z,h,w] of [[-.80,-10,5.8,5.6],[-.41,-14,5,5],[.14,-14,4.55,5.8],[.63,-9,6.1,5.4],[.91,-7,4.1,4.4]]){
    peak(s,s.anchor(x,-4.55,z,1,[x,-4.55,.77]),h,w);
  }
  balloon(s,s.anchor(-.49,2.55,1.0,1.36,[-.39,2.99,.68]),['#e08061','#e7ba75','#804e55'],.4);
  balloon(s,s.anchor(.54,1.67,-2.3,.97,[.45,1.65,.65]),['#70abad','#dec5a2','#467782'],2.7);
  balloon(s,s.anchor(.16,4.91,-6,.57,[-.63,6.51,.75]),['#c78783','#edcb97','#96666e'],4.5);
}

function tower(s,parent,w,h,d,palette,random) {
  s.box(parent,[0,h/2,0],[w,h,d],palette[0]);
  s.box(parent,[0,h+.09,0],[w*1.04,.18,d*1.03],palette[2]);
  s.box(parent,[-w*.12,h+.30,0],[w*.59,.42,d*.66],palette[0]);
  // One instanced draw for a facade, with a stable occupied-window pattern.
  const placements=[];
  const cols=Math.max(2,Math.floor(w/.29)),rows=Math.floor((h-.28)/.37);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++) {
    if(random()>.51)continue;
    placements.push([((col+.5)/cols-.5)*w,.32+row*.37,d*.502]);
  }
  if(!placements.length)return;
  const geo=new THREE.BoxGeometry(.112,.16,.035),mat=new THREE.MeshBasicMaterial({color:palette[1]});
  const lamps=new THREE.InstancedMesh(geo,mat,placements.length),matrix=new THREE.Matrix4();
  placements.forEach((xyz,i)=>{lamps.setMatrixAt(i,matrix.makeTranslation(...xyz));});
  parent.add(lamps);
}

export function city(s) {
  s.light('#a0afcd','#2f283d','#f6b8a1','#161627');s.stars(210,'#9298b3');
  sky(s,'#5e374c','#805972','#11142e');
  sun(s,.32,5.69,1.16,'#ffd48e');
  flecks(s,560,'#8ecede',-.95,.023);
  s.terrain(()=>-4.65,['#211e33','#333044']);
  const cityColors=[['#403d58','#e8ae78','#6d6075'],['#354656','#8dbfb6','#64767f'],['#57404e','#edb79c','#81616a']];
  for(let i=0;i<19;i++){
    const x=-1.18+i*.132,z=-6-s.random()*6,h=2.4+s.random()*3.9;
    tower(s,s.anchor(x,-4.54,z,1,[x,-4.54,.71]),1.06+s.random()*1.1,h,1.2,cityColors[i%3],s.random);
  }
  for(const [x,h,w,k] of [[-.81,7.8,1.95,0],[-.59,6.1,1.6,2],[.52,7.2,1.7,1],[.79,6.1,2.25,0]]){
    const building=s.anchor(x,-4.53,-3,1,[x*1.22,-4.53,.78]);building.rotation.y=-.12;
    tower(s,building,w,h,1.4,cityColors[k],s.random);
    s.beam(building,[0,h+.36,0],[0,h+1.2,0],.038,.018,'#aa9298');
    s.ball(building,[0,h+1.18,0],[.067,.065,.067],'#e08069',true);
  }
  const viaduct=s.group(s.scene,0,-2.77,1.7);
  s.box(viaduct,[0,0,0],[46,.28,.87],'#777782');
  s.box(viaduct,[0,-.27,.38],[46,.26,.11],'#47465a');
  for(let x=-21;x<23;x+=3.4){
    s.box(viaduct,[x,-1.53,0],[.35,2.8,.68],'#605967');
    s.beam(viaduct,[x,-1.18,.21],[x+.81,-.23,.21],.11,.12,'#625d69');
    s.beam(viaduct,[x,-1.18,.21],[x-.81,-.23,.21],.11,.12,'#625d69');
  }
  for(let i=-9;i<=9;i++){
    const x=i*2.3;
    s.beam(viaduct,[x,0,-.43],[x,1.55,-.43],.045,.027,'#927987');
    s.line(viaduct,[[x,1.51,-.43],[x+1.15,1.29,-.43],[x+2.3,1.51,-.43]],.018,'#b08774');
    s.ball(viaduct,[x,1.48,-.4],[.054,.054,.054],'#f8be78',true);
  }
  s.scatter(viaduct,'box',188,(o,i)=>{
    o.position.set(i*.23-21,0,.46);o.scale.set(.056,.38,.082);return '#b6a496';
  });
  const train=s.group(viaduct);
  for(let i=0;i<3;i++){
    const x=i*1.83;
    s.box(train,[x,.57,0],[1.76,.68,.64],'#548786');
    s.box(train,[x,.91,0],[1.72,.10,.66],'#b5b6a5');
    s.box(train,[x,.38,.325],[1.75,.065,.025],'#e2bc86');
    for(let j=0;j<5;j++)s.box(train,[x-.65+j*.32,.65,.332],[.235,.235,.035],'#efce94',true);
    for(const dx of [-.57,.57])s.ball(train,[x+dx,.24,.20],[.115,.115,.07],'#282b36');
  }
  s.ball(train,[4.56,.53,.24],[.062,.077,.063],'#fce2af',true);
  s.animate(t=>{train.position.x=(t*.56+17)%38-21;});
}
