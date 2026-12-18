import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { cutoutBufferToWebp } from './cutout-food.mjs';

const OUT_DIR = 'C:\\projects\\PizzaView\\public\\food';

const QUERIES = [
  { id: 'side-classic-fries', q: 'french fries sticker', size: 560 },
  { id: 'side-peri-fries', q: 'french fries bowl', size: 560 },
  { id: 'side-truffle-fries', q: 'curly fries', size: 560 },
  { id: 'side-loaded-fries', q: 'cheese fries', size: 560 },
  { id: 'side-potato-wedges', q: 'potato wedges', size: 560 },
  { id: 'side-garlic-breadsticks', q: 'garlic bread', size: 560 },
  { id: 'side-garlic-knots', q: 'garlic knots bread', size: 560 },
  { id: 'side-mozzarella-sticks', q: 'mozzarella sticks', size: 560 },
  { id: 'sub-meatball', q: 'sub sandwich', size: 580 },
  { id: 'sub-pesto-focaccia', q: 'panini sandwich', size: 580 },
  { id: 'side-chicken-sliders', q: 'burger slider', size: 580 },
  { id: 'side-bruschetta', q: 'bruschetta', size: 580 },
  { id: 'drink-choco-shake', q: 'chocolate milkshake', size: 560 },
  { id: 'drink-strawberry-shake', q: 'strawberry milkshake', size: 560 },
  { id: 'drink-iced-coffee', q: 'iced coffee glass', size: 560 },
  { id: 'drink-peach-tea', q: 'iced tea glass', size: 560 },
  { id: 'drink-lime-mojito', q: 'mojito glass', size: 560 },
  { id: 'drink-blood-orange', q: 'orange soda glass', size: 560 },
  { id: 'dessert-tiramisu', q: 'tiramisu', size: 560 },
  { id: 'dessert-lava-cake', q: 'chocolate cake dessert', size: 560 },
  { id: 'dessert-nutella-calzone', q: 'chocolate pastry', size: 560 },
  { id: 'dessert-cheesecake', q: 'cheesecake slice', size: 560 },
  { id: 'hero-pizza-slice', q: 'pizza slice sticker', size: 520 },
  { id: 'hero-pizza-box', q: 'pizza box', size: 620 },
];

async function searchOpenverse(query) {
  const urls = [
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query + ' png')}&license=cc0&page_size=8`,
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&license=cc0,pdm&page_size=8`,
  ];
  for (const url of urls) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 PizzaView/1.0' } });
    if (!res.ok) continue;
    const json = await res.json();
    if (json.results?.length) return json.results;
  }
  return [];
}

async function processRemoteImage(url, outPath, size) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      Accept: 'image/png,image/webp,image/*,*/*;q=0.8',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const img = sharp(buf);
  const meta = await img.metadata();
  if (!meta.width || meta.width < 220) throw new Error('Too small');

  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const corners = [
    0,
    (info.width - 1) * 4,
    (info.height - 1) * info.width * 4,
    (info.width * info.height - 1) * 4,
  ];
  const hasTransparentCorners = corners.every((c) => data[c + 3] < 30);

  if (hasTransparentCorners) {
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a > 0 && a < 210) {
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        const sat = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
        if (lum > 195 && sat < 34) data[i + 3] = 0;
      }
    }
    const outBuf = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
      .trim()
      .resize({
        width: size,
        height: size,
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
        kernel: sharp.kernel.lanczos3,
      })
      .webp({ quality: 92, alphaQuality: 98 })
      .toBuffer();
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, outBuf);
    return 'alpha';
  }

  // Check if image has bright studio white corners so cutout works cleanly
  const isWhiteCorner = corners.every((c) => data[c] > 215 && data[c + 1] > 215 && data[c + 2] > 215);
  if (!isWhiteCorner) {
    throw new Error('Busy background');
  }
  await cutoutBufferToWebp(buf, outPath, size);
  return 'cutout';
}

for (const item of QUERIES) {
  const outPath = path.join(OUT_DIR, `${item.id}.webp`);
  const results = await searchOpenverse(item.q);
  const sorted = [...results].sort((a, b) => {
    const score = (x) => {
      const t = (x.title || '').toLowerCase();
      let s = 0;
      if (x.url?.includes('rawpixel')) s += 8;
      if (t.includes('transparent') || t.includes('isolated')) s += 5;
      if (t.includes('clipart') || t.includes('vector') || t.includes('icon') || t.includes('drawing')) s -= 6;
      return s;
    };
    return score(b) - score(a);
  });

  let saved = false;
  for (const cand of sorted) {
    for (const u of [cand.url, cand.thumbnail]) {
      if (!u) continue;
      try {
        const mode = await processRemoteImage(u, outPath, item.size);
        console.log(`✓ ${item.id} (${mode}) <- ${cand.title}`);
        saved = true;
        break;
      } catch {
        // try next
      }
    }
    if (saved) break;
  }
  if (!saved) {
    console.log(`✗ NO_CUTOUT ${item.id}`);
  }
}
