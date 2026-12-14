import {sky, sun, ridges, gulls, flecks} from './scenery.mjs';

// Kurinji, the mountain landscape of Sangam poetry.
export function kurinji(s) {
  s.light('#dac9ff','#372454','#ffddaa','#493961');
  sky(s,'#f59f81','#ffdb9c','#3e2978',1.2);
  sun(s,.56,5.2,1.35,'#ffc578',[.42,6.5,.86]);
  ridges(s,-2,6,['#955d86','#634d81','#383960']);
  gulls(s,-.52,4.8,.85);
  const ground = (x,z) => -3.75 + .62*Math.sin(x*.48+z*.3) + .48*Math.cos(z*.8) + .09*Math.abs(x);
  s.terrain(ground,['#142937','#41664c']);
  // Each raceme carries tapering whorls of violet bells.
  for (const side of [-1,1]) {
    const bank=s.anchor(.66*side,-3.95,4,1,[.57*side,-3.7,.74]);
    const stems=Array.from({length:62},()=>({
      x:(s.random()-.5)*7, z:-s.random()*3, h:.5+2.3*s.random(), lean:s.random()-.5
    }));
    s.scatter(bank,'box',stems.length,(o,i)=>{
      const {x,z,h,lean}=stems[i];
      o.position.set(x+lean/2,h/2-.65,z);
      o.rotation.z=-Math.atan2(lean,h);
      o.scale.set(.025,Math.hypot(lean,h),.025);
      return '#6c9351';
    });
    s.scatter(bank,'pebble',stems.length*15,(o,i)=>{
      const {x,z,h,lean}=stems[Math.floor(i/15)], j=i%15, a=j*2.4;
      const r=.16-j*.006;
      o.position.set(x+lean+r*Math.cos(a),h-.74+j*.052,z+r*Math.sin(a));
      o.rotation.set(.45,a,.5*Math.cos(a));
      o.scale.set(r*.68,r*1.25,r*.72);
      return ['#593594','#9266ce','#c194f3','#9462cf','#e0b5ee'][Math.floor(j/3)];
    });
    s.animate(t=>{bank.rotation.z=.024*Math.sin(1.5*t+side);});
  }
  flecks(s,120,'#ffda91',.14,.035);
}
