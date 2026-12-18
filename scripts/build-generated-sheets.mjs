import path from 'node:path';
import { splitGrid2x2 } from './cutout-food.mjs';

const ARTIFACT_DIR = 'C:\\Users\\conne\\.gemini\\antigravity\\brain\\583ff17a-0445-48d1-9af0-a6361d88f35f';
const OUT_DIR = 'C:\\projects\\PizzaView\\public\\food';

const SHEETS = [
  {
    file: 'sheet_pizzas_1_clean_1797484502598.jpg',
    names: ['pizza-margherita', 'pizza-funghi-truffle', 'pizza-pepperoni-diavola', 'pizza-hot-honey'],
    size: 680,
  },
  {
    file: 'sheet_pizzas_2_noshadow_1797484501077.jpg',
    names: ['pizza-quattro-formaggi', 'pizza-peri-paneer', 'pizza-tandoori-chicken', 'pizza-bbq-chicken'],
    size: 680,
  },
  {
    file: 'sheet_pizzas_3_1797484488998.jpg',
    names: ['pizza-pesto-burrata', 'pizza-mediterranean', 'pizza-meat-lovers', 'pizza-farmhouse'],
    size: 680,
  },
  {
    file: 'sheet_pizzas_4_v2_1797484511867.jpg',
    names: ['pizza-spicy-mexicana', 'pizza-cheese-burst', 'pizza-detroit-pepperoni', 'pizza-thin-florentine'],
    size: 680,
  },
  {
    file: 'sheet_pizzas_5_clean_1797484503572.jpg',
    names: ['pizza-stuffed-makhani', 'pizza-sicilian-marinara', 'pizza-volcano-cheese', 'pizza-garlic-prawn'],
    size: 680,
  },
  {
    file: 'sheet_calzones_1_1797484523632.jpg',
    names: ['side-bbq-wings', 'side-onion-rings', 'calzone-pepperoni', 'calzone-spinach-ricotta'],
    size: 580,
  },
  {
    file: 'sheet_pastas_1_1797484522072.jpg',
    names: ['pasta-alfredo-penne', 'pasta-arrabbiata-fusilli', 'pasta-truffle-mac', 'bread-pullapart-garlic'],
    size: 580,
  },
];

for (const s of SHEETS) {
  await splitGrid2x2(path.join(ARTIFACT_DIR, s.file), s.names, OUT_DIR, s.size);
}
console.log('Done cutting out all 28 generated AI food assets!');
