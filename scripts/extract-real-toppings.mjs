import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const FOOD_DIR = 'C:\\projects\\PizzaView\\public\\food';
const TOP_DIR = 'C:\\projects\\PizzaView\\public\\toppings';
const SIZE = 560;

async function extractColorMaskedOverlay(pizzaFile, outName, predicate, fillHoles = true) {
  const srcPath = path.join(FOOD_DIR, pizzaFile);
  const { data, info } = await sharp(srcPath)
    .resize(SIZE, SIZE)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const cx = width / 2;
  const cy = height / 2;
  const maxInnerR = width * 0.34;

  const mask = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * channels;
      if (data[p + 3] < 40) continue;
      if (Math.hypot(x - cx, y - cy) > maxInnerR) continue;
      if (predicate(data[p], data[p + 1], data[p + 2], x, y)) {
        mask[idx] = 1;
      }
    }
  }

  // Morphological close (dilate 2px then erode 2px) to solidify interior highlights
  let cur = mask;
  if (fillHoles) {
    const dil = new Uint8Array(width * height);
    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        let on = 0;
        for (let dy = -2; dy <= 2 && !on; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (cur[(y + dy) * width + (x + dx)]) { on = 1; break; }
          }
        }
        dil[y * width + x] = on;
      }
    }
    // Flood fill from border of dil to fill any enclosed interior holes (like mushroom centers & pepperoni gloss)
    const outside = new Uint8Array(width * height);
    const q = new Int32Array(width * height);
    let h = 0, t = 0;
    const seed = (i) => { if (!dil[i] && !outside[i]) { outside[i] = 1; q[t++] = i; } };
    for (let x = 0; x < width; x++) { seed(x); seed((height - 1) * width + x); }
    for (let y = 0; y < height; y++) { seed(y * width); seed(y * width + width - 1); }
    while (h < t) {
      const i = q[h++];
      const x = i % width, y = (i - x) / width;
      if (x > 0) seed(i - 1);
      if (x < width - 1) seed(i + 1);
      if (y > 0) seed(i - width);
      if (y < height - 1) seed(i + width);
    }
    cur = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i++) {
      cur[i] = outside[i] ? 0 : 1;
    }
  }

  // Soft 1px anti-alias & remove tiny dust
  const clean = new Uint8Array(width * height);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (cur[(y + dy) * width + (x + dx)]) count++;
        }
      }
      if (cur[idx] && count >= 4) clean[idx] = 255;
      else if (!cur[idx] && count >= 5) clean[idx] = 150;
    }
  }

  for (let i = 0; i < width * height; i++) {
    data[i * 4 + 3] = clean[i];
  }

  const outPath = path.join(TOP_DIR, `${outName}.webp`);
  await sharp(data, { raw: { width, height, channels } })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(outPath);
  console.log(`✓ Solidified real photo topping: ${outPath}`);
}

await fs.mkdir(TOP_DIR, { recursive: true });
await extractColorMaskedOverlay('pizza-pepperoni-diavola.webp', 'pepperoni', (r, g, b) => r > 80 && r < 195 && g < 62 && b < 55 && r - g > 50, true);
await extractColorMaskedOverlay('pizza-margherita.webp', 'mozzarella', (r, g, b) => r > 202 && g > 190 && b > 155 && Math.abs(r - g) < 28, true);
await extractColorMaskedOverlay('pizza-margherita.webp', 'basil', (r, g, b) => g > r * 1.05 && g > b * 1.25 && g > 62, true);
await extractColorMaskedOverlay('pizza-funghi-truffle.webp', 'mushroom', (r, g, b) => r < 160 && g < 138 && b < 118 && r > 45 && r - b > 12, true);
await extractColorMaskedOverlay('pizza-peri-paneer.webp', 'paneer', (r, g, b) => r > 180 && g > 100 && g < 198 && b < 98 && r - b > 100, true);
await extractColorMaskedOverlay('pizza-spicy-mexicana.webp', 'jalapeno', (r, g, b) => g > r * 1.04 && g > b * 1.25 && g > 68, false);
await extractColorMaskedOverlay('pizza-mediterranean.webp', 'olives', (r, g, b) => r < 82 && g < 72 && b < 72 && r > 18, false);
await extractColorMaskedOverlay('pizza-cheese-burst.webp', 'tomatoes', (r, g, b) => r > 145 && g < 78 && b < 62 && r - g > 85, true);
await extractColorMaskedOverlay('pizza-farmhouse.webp', 'corn', (r, g, b) => r > 192 && g > 152 && b < 88 && r - b > 120, true);
await extractColorMaskedOverlay('pizza-hot-honey.webp', 'hot-honey', (r, g, b) => r > 175 && g > 115 && g < 175 && b < 65 && r - b > 120, false);
