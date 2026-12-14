export const worlds = [
  ['aquarium', 'Aquarium', 'A sea turtle, manta ray and jellyfish swim above a planted reef.'],
  ['kurinji', 'Kurinji', 'Violet kurinji flowers sway in the mountain country of Sangam poetry.'],
  ['mars', 'Mars', 'A six-wheeled rover crosses iron-red ground beneath layered mesas.'],
  ['dinosaurs', 'Dinosaur valley', 'Long-necked dinosaurs browse among cycads while pterosaurs glide overhead.'],
  ['moon', 'Moon landing', 'A gold lunar lander stands among craters beneath a blue Earth.'],
  ['antarctica', 'Antarctica', 'Penguins gather on a floe between blue icebergs and open water.'],
  ['dunes', 'Dune sea', 'A camel caravan walks across wind-carved dunes under a copper sun.'],
  ['mushrooms', 'Mushroom grove', 'Spotted caps shelter small amber mushrooms and drifting luminous spores.'],
  ['balloons', 'Alpine balloons', 'Striped hot-air balloons float above snow-covered mountain peaks.'],
  ['saturn', 'Saturn', 'Bands of ice circle a striped gas giant as moons orbit through the star field.'],
  ['city', 'Midnight city', 'A lit train crosses a viaduct between towers with glowing windows.'],
  ['marsh', 'Firefly marsh', 'A heron stands among cattails and lily pads as fireflies move over the water.'],
  ['lighthouse', 'Lighthouse', 'A beacon sweeps across breaking waves and a rocky cape at sunset.'],
  ['sail', 'Trade winds', 'Two tall ships heel in the swell under a flock of gulls.'],
  ['submarine', 'Deep dive', 'A yellow submarine sweeps a cone of light over a kelp forest.'],
  ['whales', 'Whale song', 'Two blue whales glide through sunlit plankton above the seabed.'],
  ['koi', 'Koi pond', 'Three speckled koi weave among pink lotus blossoms and lily pads.'],
  ['railway', 'Mountain express', 'A steam locomotive trails smoke above a mountain lake.'],
  ['airship', 'Airship', 'A striped dirigible drifts above pine forests in the last light of day.'],
  ['clockwork', 'Clockwork', 'Brass gears turn behind the hands of an open pocket watch.'],
  ['observatory', 'Observatory', 'A telescope turns under a starry sky above a forested ridge.'],
  ['station', 'Space station', 'Blue solar arrays turn as the station passes over a cloud-streaked planet.'],
  ['cabin', 'First snow', 'Smoke curls from a log cabin in a snow-covered pine forest.'],
  ['treehouse', 'Treehouse', 'A ladder and a long rope bridge lead to a house among the branches.'],
  ['shrine', 'Cherry blossoms', 'Petals fall across a red torii gate and swinging lanterns by the water.'],
  ['windmills', 'Tulip fields', 'Windmill sails turn above rows of red and gold tulips.'],
  ['temple', 'Temple tank', 'Painted temple towers overlook steps and drifting lamps on the water.'],
  ['lanterns', 'Lantern festival', 'Paper lanterns rise from a curved bridge into a starlit sky.'],
  ['galaxy', 'Spiral galaxy', 'Three arms of stars turn around a bright galactic core.'],
  ['volcano', 'Caldera', 'Embers arc above glowing lava channels on the slopes of a volcano.'],
  ['arches', 'Red rock arch', 'Flowering cacti grow below a sandstone arch as birds pass overhead.'],
  ['savanna', 'Savanna', 'An elephant and calf move beneath a flat-topped acacia.'],
  ['hummingbird', 'Hummingbird', 'An emerald hummingbird hovers beside coral-colored flowers.'],
  ['monarchs', 'Butterfly meadow', 'Orange and blue butterflies flutter over a meadow of bright flowers.']
].map(([id, name, description]) => ({id, name, description}));

const ids = worlds.map(world => world.id);
function validTrail(trail) {
  return Array.isArray(trail) ? [...new Set(trail.filter(id => ids.includes(id)))] : [];
}

// A manual visit counts towards this cycle. Keep the last choice at the end
// so it cannot be drawn again immediately at the boundary.
export function visitWorld(trail, id) {
  const seen = validTrail(trail);
  if (!ids.includes(id)) return seen;
  if (seen.length === ids.length) return [id];
  return [...seen.filter(item => item !== id), id];
}

// The stored trail is a shuffle bag shared by reloads and the New world button.
// At a cycle boundary only the previous world is excluded from the first draw.
export function drawWorld(trail, random = Math.random) {
  const seen = validTrail(trail);
  const freshCycle = seen.length === ids.length;
  const used = freshCycle ? seen.slice(-1) : seen;
  const pool = ids.filter(id => !used.includes(id));
  const id = pool[Math.floor(random() * pool.length)];
  return {id, trail: freshCycle ? [id] : [...seen, id]};
}
