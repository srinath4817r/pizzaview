import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const FOOD_DIR = 'C:\\projects\\PizzaView\\public\\food';
const TOP_DIR = 'C:\\projects\\PizzaView\\public\\toppings';
const SIZE = 560;

/**
 * Extracts a clean, bright, shadow-free circular/oval photographic piece from a pizza
 * around (cxRatio, cyRatio) with radius px, softens the rim, saves a 96x96 thumbnail,
 * and stamps naturally scattered copies onto a 560x560 transparent topping layer.
 */
async function buildCleanToppingFromPatch({
  pizzaFile,
  outId,
  cxRatio,
  cyRatio,
  pieceRadius,
  count,
  ringRadiusMin,
  ringRadiusMax,
  thumbScale = 1,
  brighten = 1.08,
  tint,
  isOlive = false,
}) {
  const srcPath = path.join(FOOD_DIR, pizzaFile);
  const meta = await sharp(srcPath).metadata();
  const w = meta.width || 680;
  const h = meta.height || 680;

  const px = Math.round(w * cxRatio);
  const py = Math.round(h * cyRatio);
  const d = pieceRadius * 2;

  const patch = await sharp(srcPath)
    .extract({
      left: Math.max(0, Math.min(w - d, px - pieceRadius)),
      top: Math.max(0, Math.min(h - d, py - pieceRadius)),
      width: d,
      height: d,
    })
    .modulate({ brightness: brighten, saturation: 1.12 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = patch;
  const rMax = pieceRadius;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * 4;
      const dist = Math.hypot(x - rMax, y - rMax) / rMax;
      if (dist > 0.96) {
        data[idx + 3] = 0;
      } else if (dist > 0.7) {
        const t = (0.96 - dist) / 0.26;
        data[idx + 3] = Math.round(255 * t * t);
      }
      // Remove any dark char specks inside patch unless it's an olive
      if (!isOlive) {
        const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
        if (lum < 48) {
          data[idx] = Math.min(255, data[idx] + 45);
          data[idx + 1] = Math.min(255, data[idx + 1] + 38);
          data[idx + 2] = Math.min(255, data[idx + 2] + 32);
        }
      }
      if (tint) {
        data[idx] = Math.min(255, Math.round(data[idx] * tint[0]));
        data[idx + 1] = Math.min(255, Math.round(data[idx + 1] * tint[1]));
        data[idx + 2] = Math.min(255, Math.round(data[idx + 2] * tint[2]));
      }
    }
  }

  const pieceBuf = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  // 1. Save crisp 96x96 thumbnail for the Select Toppings list
  const thumbPath = path.join(TOP_DIR, `thumb-${outId}.webp`);
  await sharp(pieceBuf)
    .resize(Math.round(88 * thumbScale), Math.round(88 * thumbScale), { fit: 'contain' })
    .resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(thumbPath);

  // 2. Composite clean non-overlapping scattered pieces onto 560x560 canvas
  const composites = [];
  const center = SIZE / 2;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (outId.length % 5) * 0.45;
    const rad =
      i === count - 1 && count >= 7
        ? 22
        : ringRadiusMin + ((i * 37) % Math.max(10, ringRadiusMax - ringRadiusMin));
    const x = Math.round(center + Math.cos(angle) * rad - pieceRadius);
    const y = Math.round(center + Math.sin(angle) * rad - pieceRadius);
    const rotated = await sharp(pieceBuf)
      .rotate((i * 53) % 360, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .resize(d, d, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    composites.push({ input: rotated, left: x, top: y });
  }

  const outPath = path.join(TOP_DIR, `${outId}.webp`);
  await sharp({
    create: {
      width: SIZE,
      height: SIZE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(outPath);

  console.log(`✓ Clean real photo topping + thumb: ${outId}`);
}

/**
 * Clean color-masked isolated piece extractor (no dark smudges, only vibrant crisp pieces!)
 */
async function buildCleanColorTopping(pizzaFile, outId, predicate, brighten = 1.12, isOlive = false) {
  const srcPath = path.join(FOOD_DIR, pizzaFile);
  const { data, info } = await sharp(srcPath)
    .resize(SIZE, SIZE)
    .modulate({ brightness: brighten, saturation: 1.12 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const cx = width / 2;
  const cy = height / 2;
  const maxInnerR = width * 0.32;

  const mask = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * channels;
      if (data[p + 3] < 60) continue;
      if (Math.hypot(x - cx, y - cy) > maxInnerR) continue;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      // Reject dark murky char spots unless olive
      if (!isOlive && (r + g + b) / 3 < 72) continue;
      if (predicate(r, g, b)) mask[idx] = 1;
    }
  }

  // Clean noise
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      let c = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (mask[(y + dy) * width + (x + dx)]) c++;
        }
      }
      data[idx * 4 + 3] = mask[idx] && c >= 5 ? 255 : 0;
    }
  }

  const outBuf = await sharp(data, { raw: { width, height, channels } }).png().toBuffer();
  await sharp(outBuf).webp({ quality: 92, alphaQuality: 98 }).toFile(path.join(TOP_DIR, `${outId}.webp`));

  // Save a crisp zoomed 96x96 thumbnail from the real topping
  await sharp(outBuf)
    .trim()
    .resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(path.join(TOP_DIR, `thumb-${outId}.webp`));

  console.log(`✓ Clean color-isolated real topping + thumb: ${outId}`);
}

await fs.mkdir(TOP_DIR, { recursive: true });

// Real bright creamy mozzarella pearls
await buildCleanColorTopping('pizza-margherita.webp', 'mozzarella', (r, g, b) => r > 215 && g > 205 && b > 175 && Math.abs(r - g) < 22, 1.06);
// Real vibrant sweet basil leaves
await buildCleanColorTopping('pizza-margherita.webp', 'basil', (r, g, b) => g > r * 1.1 && g > b * 1.32 && g > 75, 1.12);
// Real cupped pepperoni slices (clean bright circles from pepperoni-diavola)
await buildCleanToppingFromPatch({
  pizzaFile: 'pizza-pepperoni-diavola.webp',
  outId: 'pepperoni',
  cxRatio: 0.5,
  cyRatio: 0.5,
  pieceRadius: 27,
  count: 9,
  ringRadiusMin: 78,
  ringRadiusMax: 138,
  brighten: 1.15,
});
// Real roasted cremini mushroom slice (clean bright mushroom patch from funghi-truffle)
await buildCleanToppingFromPatch({
  pizzaFile: 'pizza-funghi-truffle.webp',
  outId: 'mushroom',
  cxRatio: 0.58,
  cyRatio: 0.34,
  pieceRadius: 28,
  count: 8,
  ringRadiusMin: 72,
  ringRadiusMax: 138,
  brighten: 1.18,
});
// Real charred peri-peri paneer cubes
await buildCleanToppingFromPatch({
  pizzaFile: 'pizza-peri-paneer.webp',
  outId: 'paneer',
  cxRatio: 0.5,
  cyRatio: 0.34,
  pieceRadius: 24,
  count: 8,
  ringRadiusMin: 74,
  ringRadiusMax: 132,
  brighten: 1.16,
});
// Real green jalapeno rings
await buildCleanColorTopping('pizza-spicy-mexicana.webp', 'jalapeno', (r, g, b) => g > r * 1.08 && g > b * 1.32 && g > 75, 1.14);
// Real Kalamata olives (lightened slightly so they never look like muddy smudges!)
await buildCleanToppingFromPatch({
  pizzaFile: 'pizza-mediterranean.webp',
  outId: 'olives',
  cxRatio: 0.44,
  cyRatio: 0.38,
  pieceRadius: 18,
  count: 9,
  ringRadiusMin: 68,
  ringRadiusMax: 142,
  brighten: 1.24,
  isOlive: true,
});
// Real halved cherry tomatoes
await buildCleanToppingFromPatch({
  pizzaFile: 'pizza-cheese-burst.webp',
  outId: 'tomatoes',
  cxRatio: 0.42,
  cyRatio: 0.34,
  pieceRadius: 23,
  count: 8,
  ringRadiusMin: 72,
  ringRadiusMax: 136,
  brighten: 1.14,
});
// Real golden sweet corn
await buildCleanColorTopping('pizza-farmhouse.webp', 'corn', (r, g, b) => r > 205 && g > 165 && b < 90 && r - b > 125, 1.1);
// Real warm golden chili hot honey glaze
await buildCleanColorTopping('pizza-hot-honey.webp', 'hot-honey', (r, g, b) => r > 188 && g > 130 && g < 185 && b < 72 && r - b > 120, 1.18);
