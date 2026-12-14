import {kurinji} from './kurinji.mjs';
import {createStage} from './stage.mjs';
import {mars, moon, saturn} from './space.mjs';
import {dinosaurs, antarctica, dunes, marsh} from './wildlife.mjs';
import {mushrooms, balloons, city} from './landscapes.mjs';
import {lighthouse, sail, submarine, whales, koi} from './ocean.mjs';
import {railway, airship, clockwork, observatory, station} from './machines.mjs';
import {cabin, treehouse, shrine, windmills, temple, lanterns} from './places.mjs';
import {galaxy, volcano, arches, savanna, hummingbird, monarchs} from './nature.mjs';

const builders = {kurinji, mars, dinosaurs, moon, antarctica, dunes, mushrooms, balloons, saturn, city, marsh,
  lighthouse, sail, submarine, whales, koi,
  railway, airship, clockwork, observatory, station,
  cabin, treehouse, shrine, windmills, temple, lanterns,
  galaxy, volcano, arches, savanna, hummingbird, monarchs};

export function makeDiorama(id, {seed}) {
  const stage = createStage(seed);
  builders[id](stage);
  return stage;
}
