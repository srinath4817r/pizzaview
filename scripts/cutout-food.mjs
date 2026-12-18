import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Flood-fills pure studio white & faint neutral drop-shadow background strictly from outer borders
 * (preserving interior mozzarella, cream, whipped cream, and plates), then erodes + defringes
 * boundary pixels against pure white (#FFFFFF) so cutouts look razor-sharp with ZERO white halo
 * in both Dark Mode (#0E0E10) and Light Mode (#F5F5F3).
 */
export async function cutoutBufferToWebp(inputBuffer, outPath, size = 640) {
  const { data, info } = await sharp(inputBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);

  const isStudioBg = (idx, strictness = 0) => {
    const p = idx * channels;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const sat = maxC - minC;
    const dr = 255 - r;
    const dg = 255 - g;
    const db = 255 - b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (strictness === 0) {
      return dist <= 62 || (minC >= 202 && sat <= 18);
    }
    return dist <= 52 || (minC >= 206 && sat <= 15);
  };

  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    if (isStudioBg(idx, 0)) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    const neighbors = [
      x > 0 ? idx - 1 : -1,
      x < width - 1 ? idx + 1 : -1,
      y > 0 ? idx - width : -1,
      y < height - 1 ? idx + width : -1,
    ];

    for (const n of neighbors) {
      if (n < 0 || visited[n]) continue;
      if (isStudioBg(n, 1)) {
        visited[n] = 1;
        isBg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Pass 2: Erode 1px of bright low-saturation fringe touching background so zero white ring remains on dark mode
  const ring1 = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (isBg[idx]) continue;
      const touchesBg =
        isBg[idx - 1] || isBg[idx + 1] || isBg[idx - width] || isBg[idx + width];
      if (!touchesBg) continue;
      const p = idx * channels;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const minC = Math.min(r, g, b);
      const sat = Math.max(r, g, b) - minC;
      if (minC >= 172 && sat <= 34) {
        ring1.push(idx);
      }
    }
  }
  for (const idx of ring1) {
    isBg[idx] = 1;
  }

  // Pass 3: Soft edge anti-alias + un-premultiply white halo on remaining boundary pixels
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * channels;
      if (isBg[idx]) {
        data[p + 3] = 0;
      } else {
        const touchesBg =
          (x > 0 && isBg[idx - 1]) ||
          (x < width - 1 && isBg[idx + 1]) ||
          (y > 0 && isBg[idx - width]) ||
          (y < height - 1 && isBg[idx + width]);

        if (touchesBg) {
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const lum = (r + g + b) / 3;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > 160 && sat < 48) {
            const alphaNorm = Math.max(0.12, Math.min(1, (240 - lum) / 80));
            data[p] = Math.max(0, Math.min(255, Math.round((r - (1 - alphaNorm) * 255) / alphaNorm)));
            data[p + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - alphaNorm) * 255) / alphaNorm)));
            data[p + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - alphaNorm) * 255) / alphaNorm)));
            data[p + 3] = Math.round(alphaNorm * 230);
          }
        }

        if (data[p + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    throw new Error(`Empty cutout for ${outPath}`);
  }

  const pad = 8;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  const trimmed = await sharp(data, { raw: { width, height, channels } })
    .extract({ left: cropX, top: cropY, width: cropW, height: cropH })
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
  await fs.writeFile(outPath, trimmed);
}

/**
 * Splits a 2x2 grid image into 4 quadrants and runs cutoutBufferToWebp on each.
 */
export async function splitGrid2x2(inputPath, outNames, outDir = 'public/food', size = 640) {
  const meta = await sharp(inputPath).metadata();
  const w = meta.width;
  const h = meta.height;
  const hw = Math.floor(w / 2);
  const hh = Math.floor(h / 2);

  const boxes = [
    { left: 0, top: 0, width: hw, height: hh },
    { left: hw, top: 0, width: w - hw, height: hh },
    { left: 0, top: hh, width: hw, height: h - hh },
    { left: hw, top: hh, width: w - hw, height: h - hh },
  ];

  for (let i = 0; i < 4; i++) {
    if (!outNames[i]) continue;
    const qBuf = await sharp(inputPath).extract(boxes[i]).png().toBuffer();
    const outPath = path.join(outDir, `${outNames[i]}.webp`);
    await cutoutBufferToWebp(qBuf, outPath, size);
    console.log(`✓ ${outPath}`);
  }
}
