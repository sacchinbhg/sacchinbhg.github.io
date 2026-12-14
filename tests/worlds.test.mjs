import test from 'node:test';
import assert from 'node:assert/strict';
import {worlds, drawWorld, visitWorld} from '../worlds/catalog.mjs';
import {makeDiorama} from '../worlds/diorama.mjs';
import {disposeTree} from '../aquarium/creatures.mjs';
import {rng} from '../models/geometry.mjs';

test('shuffle visits every world once per cycle and changes at the boundary', () => {
  const random = rng(812);
  const ids = worlds.map(world => world.id);
  assert.equal(ids.length, 34);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(worlds.map(w => w.name)).size, ids.length);
  assert.ok(worlds.every(w => w.description && w.name && /^[a-z]+$/.test(w.id)));
  assert.ok(['aquarium', 'mars', 'dinosaurs'].every(id => ids.includes(id)));
  let trail = null, previous;
  for (let cycle = 0; cycle < 8; cycle++) {
    const visited = [];
    for (let i = 0; i < ids.length; i++) {
      const next = drawWorld(trail, random);
      assert.notEqual(next.id, previous);
      visited.push(next.id); trail = next.trail; previous = next.id;
    }
    assert.deepEqual(visited.toSorted(), ids.toSorted());
  }
});

test('visits from the picker share a cycle with shuffle and survive old session data', () => {
  const ids = worlds.map(w => w.id);
  const previous = ids.slice(0,11);
  const trail = visitWorld(previous, 'galaxy');
  assert.deepEqual(trail, [...previous,'galaxy']);
  assert.deepEqual(visitWorld(['moon','removed','mars'], 'moon'), ['mars','moon']);
  assert.deepEqual(visitWorld(ids, 'station'), ['station']);
  assert.ok(!trail.includes(drawWorld(trail, () => 0).id));
  assert.notEqual(drawWorld(visitWorld(ids, 'aquarium'), () => 0).id, 'aquarium');
  assert.deepEqual(visitWorld(null, 'removed'), []);
});

test('stale or invalid session data still produces a valid world', () => {
  for (const old of ['obsolete', {}, ['mars', 'mars', 'removed'], null]) {
    const {id, trail} = drawWorld(old, () => .99);
    assert.ok(worlds.some(w => w.id === id));
    assert.equal(new Set(trail).size, trail.length);
    assert.ok(!trail.includes('removed'));
  }
});

for (const {id} of worlds.filter(w => w.id !== 'aquarium')) {
  test(id + ' builds and animates in landscape and portrait', () => {
    const stage = makeDiorama(id, {seed: 82});
    for (const [w,h,t] of [[1056,660,0],[390,844,47]]) {
      stage.resize(w,h); stage.update(t); stage.scene.updateMatrixWorld(true);
      let meshes = 0;
      stage.scene.traverse(object => {
        assert.ok(object.matrixWorld.elements.every(Number.isFinite));
        if (!object.isMesh) return;
        assert.ok(object.geometry.attributes.position.count >= 3);
        assert.ok(object.geometry.attributes.position.array.every(Number.isFinite));
        if (object.isInstancedMesh) {
          assert.ok(object.instanceMatrix.array.every(Number.isFinite));
          if (object.instanceColor) assert.ok(object.instanceColor.array.every(Number.isFinite));
        }
        if (object.geometry.attributes.color) assert.ok(object.geometry.attributes.color.array.every(Number.isFinite));
        meshes++;
      });
      assert.ok(meshes > 0);
    }
    disposeTree(stage.scene);
  });
}
