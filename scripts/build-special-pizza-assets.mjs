import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const FOOD_DIR = 'C:\\projects\\PizzaView\\public\\food';
const TOPPINGS_DIR = 'C:\\projects\\PizzaView\\public\\toppings';

async function buildRawAndBaked() {
  const bakedSrc = path.join(FOOD_DIR, 'pizza-pepperoni-diavola.webp');
  const bakedOut = path.join(FOOD_DIR, 'pizza-baked.webp');
  const rawOut = path.join(FOOD_DIR, 'pizza-raw.webp');

  await fs.copyFile(bakedSrc, bakedOut);

  const { data, info } = await sharp(bakedSrc)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) * 0.48;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const a = data[idx + 3];
      if (a < 10) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const dist = Math.hypot(x - cx, y - cy) / maxR;

      // Smooth blend weight between outer dough (1.0) and inner topping zone (0.0)
      const t = Math.max(0, Math.min(1, (dist - 0.65) / 0.14));
      const doughBlend = t * t * (3 - 2 * t);

      // Raw outer dough color
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const rawDoughR = Math.min(246, 174 + lum * 0.31);
      const rawDoughG = Math.min(234, rawDoughR * 0.93);
      const rawDoughB = Math.min(210, rawDoughR * 0.81);

      // Raw inner color (fresher tomato, whiter unmelted mozzarella, uncooked pepperoni)
      let rawInR = r;
      let rawInG = g;
      let rawInB = b;
      const isDarkChar = r < 90 && g < 68 && b < 58;
      if (isDarkChar) {
        rawInR = 240;
        rawInG = 235;
        rawInB = 222;
      } else if (r > 135 && g > 115 && b > 82 && r - b < 78) {
        rawInR = Math.min(250, r + 24);
        rawInG = Math.min(247, g + 28);
        rawInB = Math.min(240, b + 44);
      } else {
        rawInR = Math.min(242, Math.round(r * 1.1));
        rawInG = Math.min(216, Math.round(g * 1.03));
        rawInB = Math.min(198, Math.round(b * 1.0));
      }

      data[idx] = Math.round(rawInR * (1 - doughBlend) + rawDoughR * doughBlend);
      data[idx + 1] = Math.round(rawInG * (1 - doughBlend) + rawDoughG * doughBlend);
      data[idx + 2] = Math.round(rawInB * (1 - doughBlend) + rawDoughB * doughBlend);
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(rawOut);

  console.log('✓ Built smooth pixel-aligned pizza-baked.webp & pizza-raw.webp');
}

async function buildCustomPieBase() {
  // Use Quattro Formaggi (clean blistered crust + golden melted mozzarella) tinted warmly with San Marzano sauce swirl!
  const src = path.join(FOOD_DIR, 'pizza-quattro-formaggi.webp');
  const out = path.join(FOOD_DIR, 'builder-pizza-base.webp');

  const { data, info } = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) * 0.48;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      if (data[idx + 3] < 10) continue;
      const dist = Math.hypot(x - cx, y - cy) / maxR;

      if (dist <= 0.72) {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        // Cleanse blue-cheese specks into warm creamy mozzarella, and add rich tomato sauce pockets near rim
        const isBlueSpeck = b > r * 0.88 && r < 175;
        if (isBlueSpeck) {
          data[idx] = 236;
          data[idx + 1] = 218;
          data[idx + 2] = 176;
        }
        // Subtle San Marzano tomato sauce ring showing under melted cheese
        const sauceMix = Math.max(0, Math.min(0.65, (dist - 0.48) * 2.2));
        if (sauceMix > 0) {
          const blend = sauceMix * (1 - Math.max(0, (dist - 0.67) / 0.05));
          data[idx] = Math.round(data[idx] * (1 - blend * 0.35) + 196 * (blend * 0.35));
          data[idx + 1] = Math.round(data[idx + 1] * (1 - blend * 0.65) + 46 * (blend * 0.65));
          data[idx + 2] = Math.round(data[idx + 2] * (1 - blend * 0.72) + 32 * (blend * 0.72));
        }
        // Ensure zero dull gray
        if (g < 80 && r < 80) {
          data[idx] = 224;
          data[idx + 1] = 200;
          data[idx + 2] = 152;
        }
      }
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(out);

  console.log('✓ Built clean builder-pizza-base.webp');
}

async function buildToppingsSvgOverlays() {
  await fs.mkdir(TOPPINGS_DIR, { recursive: true });

  // High-resolution 3D-shaded botanical & gourmet topping cutout sprites (560x560 transparent webp)
  const makeCircularSvg = (piecesSvg) =>
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 560" width="560" height="560">${piecesSvg}</svg>`);

  const specs = {
    'pepperoni': makeCircularSvg(`
      <defs>
        <radialGradient id="pep" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#D9483B"/><stop offset="68%" stop-color="#9E2118"/><stop offset="100%" stop-color="#580D08"/>
        </radialGradient>
        <filter id="ds"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.45"/></filter>
      </defs>
      ${[
        [280,145,30],[385,185,29],[415,285,31],[375,385,28],[280,418,30],
        [182,385,29],[146,285,30],[182,182,28],[280,276,32],[232,226,26],[334,232,27],[322,332,27],[226,330,26]
      ].map(([x,y,r]) => `
        <g filter="url(#ds)" transform="translate(${x},${y})">
          <circle r="${r}" fill="url(#pep)" stroke="#4A0A06" stroke-width="2"/>
          <circle cx="-6" cy="-7" r="3.2" fill="#F6D5B8" opacity="0.65"/>
          <circle cx="8" cy="4" r="2.8" fill="#F6D5B8" opacity="0.55"/>
          <circle cx="-4" cy="9" r="2.4" fill="#F6D5B8" opacity="0.5"/>
          <circle cx="5" cy="-9" r="2.2" fill="#F6D5B8" opacity="0.55"/>
        </g>`).join('')}
    `),
    'basil': makeCircularSvg(`
      <defs>
        <linearGradient id="bas" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#65B849"/><stop offset="55%" stop-color="#2E7D2B"/><stop offset="100%" stop-color="#174919"/>
        </linearGradient>
        <filter id="ds"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.4"/></filter>
      </defs>
      ${[
        [280,165,-18,1.05],[372,225,42,0.95],[362,340,118,1.0],[242,395,-145,0.95],
        [176,305,-88,1.0],[195,205,-48,0.92],[280,280,15,1.12]
      ].map(([x,y,rot,s]) => `
        <g filter="url(#ds)" transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
          <path d="M0 -34 C22 -24, 28 6, 0 34 C-28 6, -22 -24, 0 -34 Z" fill="url(#bas)" stroke="#143D16" stroke-width="1.2"/>
          <path d="M0 -28 L0 30 M0 -10 L12 -18 M0 2 L-13 -8 M0 14 L11 6" stroke="#9EE07A" stroke-width="1.4" opacity="0.65" stroke-linecap="round"/>
        </g>`).join('')}
    `),
    'mushroom': makeCircularSvg(`
      <defs>
        <linearGradient id="mcap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9A7B64"/><stop offset="100%" stop-color="#4A3528"/>
        </linearGradient>
        <linearGradient id="mstem" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#DFD0BE"/><stop offset="100%" stop-color="#B59E88"/>
        </linearGradient>
        <filter id="ds"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.42"/></filter>
      </defs>
      ${[
        [280,150,15],[378,195,62],[408,292,105],[358,388,148],[264,412,-160],
        [174,365,-112],[154,262,-62],[204,176,-22],[285,278,34],[235,310,-40],[330,245,80]
      ].map(([x,y,rot]) => `
        <g filter="url(#ds)" transform="translate(${x},${y}) rotate(${rot})">
          <path d="M-24 2 C-24 -22, 24 -22, 24 2 C24 10, 12 10, 9 10 L7 25 C7 29, -7 29, -7 25 L-9 10 C-12 10, -24 10, -24 2 Z" fill="url(#mstem)" stroke="#5E4636" stroke-width="1.3"/>
          <path d="M-25 1 C-25 -22, 25 -22, 25 1 C16 -2, -16 -2, -25 1 Z" fill="url(#mcap)"/>
          <path d="M-15 4 L-9 10 M15 4 L9 10" stroke="#5A4030" stroke-width="2" stroke-linecap="round"/>
        </g>`).join('')}
    `),
    'mozzarella': makeCircularSvg(`
      <defs>
        <radialGradient id="moz" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="68%" stop-color="#F7F1E1"/><stop offset="100%" stop-color="#DFCFAF"/>
        </radialGradient>
        <filter id="ds"><feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-opacity="0.32"/></filter>
      </defs>
      ${[
        [280,158,28,22],[374,205,24,28],[398,302,27,21],[344,390,23,26],[244,405,28,22],
        [168,334,24,27],[172,226,26,22],[278,278,30,25],[332,268,21,24],[222,268,22,20]
      ].map(([x,y,rx,ry]) => `
        <g filter="url(#ds)" transform="translate(${x},${y})">
          <ellipse rx="${rx}" ry="${ry}" fill="url(#moz)" stroke="#D4C29E" stroke-width="1"/>
          <ellipse cx="-6" cy="-6" rx="${rx*0.35}" ry="${ry*0.26}" fill="#FFFFFF" opacity="0.8"/>
        </g>`).join('')}
    `),
    'jalapeno': makeCircularSvg(`
      <defs>
        <filter id="ds"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity="0.38"/></filter>
      </defs>
      ${[
        [240,152,18],[346,168,16],[408,246,17],[394,344,18],[318,412,16],
        [214,398,17],[148,326,18],[156,224,16],[274,244,17],[328,314,16],[226,314,17]
      ].map(([x,y,r]) => `
        <g filter="url(#ds)" transform="translate(${x},${y})">
          <circle r="${r}" fill="none" stroke="#1E7B2E" stroke-width="6.5"/>
          <circle r="${r-3.5}" fill="none" stroke="#85D65C" stroke-width="2"/>
          <circle cx="-3" cy="-2" r="2" fill="#FDE68A"/>
          <circle cx="4" cy="2" r="1.8" fill="#FDE68A"/>
        </g>`).join('')}
    `),
    'olives': makeCircularSvg(`
      <defs>
        <filter id="ds"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity="0.45"/></filter>
      </defs>
      ${[
        [262,148,14],[358,182,13],[412,272,14],[376,368,13],[292,412,14],
        [192,382,13],[148,296,14],[176,198,13],[252,258,13],[326,288,14],[282,342,13],[216,228,12]
      ].map(([x,y,r]) => `
        <g filter="url(#ds)" transform="translate(${x},${y})">
          <circle r="${r}" fill="none" stroke="#1E1B24" stroke-width="6.5"/>
          <circle cx="-3" cy="-3" r="${r-1}" fill="none" stroke="#524C61" stroke-width="1.4" opacity="0.6"/>
        </g>`).join('')}
    `),
    'paneer': makeCircularSvg(`
      <defs>
        <linearGradient id="pan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F6C876"/><stop offset="65%" stop-color="#DC7A29"/><stop offset="100%" stop-color="#7C2D12"/>
        </linearGradient>
        <filter id="ds"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.42"/></filter>
      </defs>
      ${[
        [280,152,18],[376,204,-25],[400,302,38],[344,388,12],[242,404,-18],
        [164,332,45],[174,224,-32],[280,278,20],[326,258,-15],[228,288,28]
      ].map(([x,y,rot]) => `
        <g filter="url(#ds)" transform="translate(${x},${y}) rotate(${rot})">
          <rect x="-18" y="-18" width="36" height="36" rx="6" fill="url(#pan)" stroke="#6B210B" stroke-width="1.5"/>
          <rect x="-13" y="-13" width="26" height="26" rx="4" fill="#FDE68A" opacity="0.28"/>
        </g>`).join('')}
    `),
    'tomatoes': makeCircularSvg(`
      <defs>
        <radialGradient id="tom" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#FF6B57"/><stop offset="70%" stop-color="#DC2626"/><stop offset="100%" stop-color="#7F1D1D"/>
        </radialGradient>
        <filter id="ds"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.38"/></filter>
      </defs>
      ${[
        [232,160,15],[342,162,-22],[404,252,44],[382,356,112],[280,410,165],
        [180,362,-128],[156,258,-68],[280,272,28],[328,248,-40],[224,316,52]
      ].map(([x,y,rot]) => `
        <g filter="url(#ds)" transform="translate(${x},${y}) rotate(${rot})">
          <ellipse rx="20" ry="16" fill="url(#tom)" stroke="#7F1D1D" stroke-width="1.4"/>
          <ellipse cx="-6" cy="0" rx="6" ry="9" fill="#FCA5A5" opacity="0.55"/>
          <ellipse cx="6" cy="0" rx="6" ry="9" fill="#FCA5A5" opacity="0.55"/>
        </g>`).join('')}
    `),
    'hot-honey': makeCircularSvg(`
      <defs>
        <linearGradient id="hon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FDE047"/><stop offset="50%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
        <filter id="glow"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#F59E0B" flood-opacity="0.5"/></filter>
      </defs>
      <g filter="url(#glow)" fill="none" stroke="url(#hon)" stroke-linecap="round" opacity="0.88">
        <path d="M165 210 Q220 175 280 205 T395 205" stroke-width="6"/>
        <path d="M150 265 Q230 230 295 270 T415 260" stroke-width="7"/>
        <path d="M160 325 Q235 295 305 335 T405 320" stroke-width="6"/>
        <path d="M195 375 Q265 350 355 378" stroke-width="5"/>
      </g>
    `),
    'corn': makeCircularSvg(`
      <defs>
        <radialGradient id="crn" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#FEF08A"/><stop offset="65%" stop-color="#FACC15"/><stop offset="100%" stop-color="#CA8A04"/>
        </radialGradient>
        <filter id="ds"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.35"/></filter>
      </defs>
      ${[
        [240,155],[295,148],[355,175],[398,225],[412,285],[392,345],[342,392],[280,415],
        [218,395],[168,350],[148,288],[162,226],[198,178],[256,228],[318,222],[348,282],
        [312,342],[242,346],[205,286],[276,282],[288,188],[215,318],[355,248],[256,378]
      ].map(([x,y], i) => `
        <g filter="url(#ds)" transform="translate(${x},${y}) rotate(${(i*37)%360})">
          <rect x="-7" y="-5.5" width="14" height="11" rx="4.5" fill="url(#crn)" stroke="#A16207" stroke-width="0.8"/>
        </g>`).join('')}
    `),
  };

  for (const [name, svg] of Object.entries(specs)) {
    const outPath = path.join(TOPPINGS_DIR, `${name}.webp`);
    await sharp(svg, { density: 240 })
      .resize(560, 560)
      .webp({ quality: 92, alphaQuality: 98 })
      .toFile(outPath);
    console.log(`✓ ${outPath}`);
  }
}

await buildRawAndBaked();
await buildCustomPieBase();
await buildToppingsSvgOverlays();
