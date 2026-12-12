import * as THREE from '../vendor/three/three.module.js';
import {rng} from '../models/geometry.mjs';
import {tube} from '../aquarium/creatures.mjs';

export const TAU = Math.PI * 2;

export function createStage(seed) {
  const scene = new THREE.Scene(), random = rng(seed);
  scene.background = new THREE.Color('#080d14');
  const materials = new Map(), cylinders = new Map(), anchors = [], animations = [];
  const sphere = new THREE.SphereGeometry(1, 28, 20), cube = new THREE.BoxGeometry(1, 1, 1);
  const pebble = new THREE.SphereGeometry(1, 12, 8), speck = new THREE.SphereGeometry(1, 8, 6);
  const pointUp = new THREE.Vector3(0, 1, 0);

  function light(sky, earth, sunColor, fog) {
    scene.fog = new THREE.FogExp2(fog, .033);
    scene.add(new THREE.HemisphereLight(sky, earth, 1.8));
    const sun = new THREE.DirectionalLight(sunColor, 2.5);
    sun.position.set(-7, 9, 5); scene.add(sun);
    const rim = new THREE.DirectionalLight('#e0dbd8', 1.1);
    rim.position.set(6, 4, -4); scene.add(rim);
  }
  function paint(color, glow = false) {
    const key = color + '/' + glow;
    if (!materials.has(key)) {
      materials.set(key, glow ? new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide}) :
        new THREE.MeshStandardMaterial({color, roughness: .86, side: THREE.DoubleSide}));
    }
    return materials.get(key);
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const object = new THREE.Group();
    object.position.set(x, y, z); parent.add(object); return object;
  }
  // Screen-relative x, world-space height/depth. Each main subject can have a
  // separate portrait composition without distorting its geometry.
  function anchor(x, y, z, scale = 1, portrait = [x, y, .68]) {
    const object = group(scene);
    anchors.push({object, x, y, z, scale, portrait});
    return object;
  }
  function mesh(parent, geometry, color, xyz, scale = [1, 1, 1], glow = false) {
    const object = new THREE.Mesh(geometry, typeof color === 'string' ? paint(color, glow) : color);
    object.position.set(...xyz); object.scale.set(...scale); parent.add(object); return object;
  }
  function ball(p, xyz, scale, color, glow) {
    const radius = Math.max(...scale);
    return mesh(p, radius < .14 ? speck : radius < .53 ? pebble : sphere, color, xyz, scale, glow);
  }
  const box = (p, xyz, scale, color, glow) => mesh(p, cube, color, xyz, scale, glow);
  function cylinder(p, xyz, top, bottom, height, color, sides = 20) {
    const key = [top,bottom,sides].join('/');
    if (!cylinders.has(key)) cylinders.set(key, new THREE.CylinderGeometry(top,bottom,1,sides));
    return mesh(p, cylinders.get(key), color, xyz, [1,height,1]);
  }
  function beam(p, from, to, bottom, top, color, sides = 10) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), direction = b.clone().sub(a);
    const piece = cylinder(p, a.lerp(b,.5).toArray(), top, bottom, direction.length(), color, sides);
    piece.quaternion.setFromUnitVectors(pointUp, direction.normalize());
    return piece;
  }
  function line(p, points, radius, color) { return tube(p, points, radius, paint(color), 18); }
  function ring(p, xyz, radius, thickness, color) {
    return mesh(p, new THREE.TorusGeometry(radius, thickness, 8, 56), color, xyz);
  }
  // Smooth taper around an authored centerline for necks, tails and stems.
  function limb(p, points, radii, color) {
    const curve = new THREE.CatmullRomCurve3(points.map(v => new THREE.Vector3(...v)));
    const steps = points.length * 6, sides = 12, vertices = [], indices = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, center = curve.getPoint(u), tangent = curve.getTangent(u);
      const normal = Math.abs(tangent.z) > .999 ? new THREE.Vector3(1,0,0) : new THREE.Vector3(0,0,1);
      normal.cross(tangent).normalize();
      const binormal = tangent.clone().cross(normal), at = u * (radii.length - 1), j = Math.floor(at);
      const radius = THREE.MathUtils.lerp(radii[j], radii[Math.min(j + 1, radii.length - 1)], at - j);
      for (let k = 0; k < sides; k++) {
        const angle = k * TAU / sides;
        vertices.push(...center.clone().addScaledVector(normal, radius * Math.cos(angle)).addScaledVector(binormal, radius * Math.sin(angle)).toArray());
        if (i < steps) {
          const a = i * sides + k, b = i * sides + (k + 1) % sides;
          indices.push(a, b, a + sides, b, b + sides, a + sides);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices); geo.computeVertexNormals(); return mesh(p, geo, color, [0, 0, 0]);
  }
  // One draw for a whole field of independently oriented, tinted details.
  function scatter(parent, shape, count, place, glow = false) {
    const geometry = {box: cube, pebble, speck}[shape] ?? shape;
    const batch = new THREE.InstancedMesh(geometry, paint('#ffffff', glow), count);
    const item = new THREE.Object3D(), tint = new THREE.Color();
    for (let i = 0; i < count; i++) {
      item.position.set(0,0,0); item.scale.setScalar(1); item.rotation.set(0,0,0);
      const color = place(item, i);
      item.updateMatrix();
      batch.setMatrixAt(i, item.matrix);
      batch.setColorAt(i, tint.set(color));
    }
    parent.add(batch);
    return batch;
  }
  function terrain(height, palette) {
    const geo = new THREE.PlaneGeometry(74, 54, 256, 180);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, colors = [];
    const low = new THREE.Color(palette[0]), high = new THREE.Color(palette[1]), tint = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i) - 12, y = height(x,z);
      pos.setXYZ(i, x, y, z);
      const band = .47 + .23 * Math.sin(x * .7 + z * 1.5 + y * 6) + .15 * Math.sin(z * 3.5 - x * .4)
        + .09 * Math.sin(9*z + 2*x + 2*Math.sin(x+z)) + .06 * Math.cos(16*x - z*12);
      colors.push(...tint.copy(low).lerp(high, band).toArray());
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return mesh(scene, geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, color: '#c3c5ca'}), [0, 0, 0]);
  }
  function stars(count, color = '#bbd0e5') {
    for (let layer=0; layer<3; layer++) {
      const vertices = [];
      const n = Math.ceil(count * [2.3,.55,.11][layer]);
      for (let i=0;i<n;i++) vertices.push((random()-.5)*66,(random()-.45)*32,-11-random()*13);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      const mat = new THREE.PointsMaterial({color, size:[.09,.16,.24][layer], fog:false});
      scene.add(new THREE.Points(geo, mat));
    }
  }
  function resize(w,h) {
    const portrait = w / h < .95;
    for (const a of anchors) {
      const [x,y,factor] = portrait ? a.portrait : [a.x, a.y, 1];
      const halfWidth = Math.min(23, (16.5 - a.z) * .384 * w / h);
      a.object.position.set(x * halfWidth, y, a.z);
      a.object.scale.setScalar(a.scale * factor);
    }
  }
  return {scene, random, scatter, light, group, anchor, mesh, ball, box, cylinder, beam, line, ring, limb, terrain, stars,
    animate: fn => animations.push(fn), resize, update(t) { for (const fn of animations) fn(t); }};
}
