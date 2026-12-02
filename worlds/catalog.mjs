export const worlds = [
  ['aquarium', 'Aquarium', 'A sea turtle, manta ray and jellyfish swim above a planted reef.'],
  ['mars', 'Mars', 'A six-wheeled rover crosses iron-red ground beneath layered mesas.'],
  ['dinosaurs', 'Dinosaur valley', 'Long-necked dinosaurs browse among cycads while pterosaurs glide overhead.'],
  ['moon', 'Moon landing', 'A gold lunar lander stands among craters beneath a blue Earth.'],
  ['antarctica', 'Antarctica', 'Penguins gather on a floe between blue icebergs and open water.'],
  ['dunes', 'Dune sea', 'A camel caravan walks across wind-carved dunes under a copper sun.'],
  ['mushrooms', 'Mushroom grove', 'Spotted caps shelter small amber mushrooms and drifting luminous spores.'],
  ['balloons', 'Alpine balloons', 'Striped hot-air balloons float above snow-covered mountain peaks.'],
  ['saturn', 'Saturn', 'Bands of ice circle a striped gas giant as moons orbit through the star field.'],
  ['city', 'Midnight city', 'A lit train crosses a viaduct between towers with glowing windows.'],
  ['marsh', 'Firefly marsh', 'A heron stands among cattails and lily pads as fireflies move over the water.']
].map(([id, name, description]) => ({id, name, description}));

// The stored trail is a shuffle bag shared by reloads and the New world button.
// At a cycle boundary only the previous world is excluded from the first draw.
export function drawWorld(trail, random = Math.random) {
  const ids = worlds.map(world => world.id);
  const seen = Array.isArray(trail) ? [...new Set(trail.filter(id => ids.includes(id)))] : [];
  const freshCycle = seen.length === ids.length;
  const used = freshCycle ? seen.slice(-1) : seen;
  const pool = ids.filter(id => !used.includes(id));
  const id = pool[Math.floor(random() * pool.length)];
  return {id, trail: freshCycle ? [id] : [...seen, id]};
}
