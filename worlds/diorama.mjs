import {createStage} from './stage.mjs';
import {mars, moon, saturn} from './space.mjs';
import {dinosaurs, antarctica, dunes, marsh} from './wildlife.mjs';
import {mushrooms, balloons, city} from './landscapes.mjs';

const builders = {mars, dinosaurs, moon, antarctica, dunes, mushrooms, balloons, saturn, city, marsh};

export function makeDiorama(id, {seed}) {
  const stage = createStage(seed);
  builders[id](stage);
  return stage;
}
