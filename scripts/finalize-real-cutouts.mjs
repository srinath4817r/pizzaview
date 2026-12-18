import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const RAW_DIR = 'C:\\projects\\PizzaView\\raw-assets\\real-cutouts';
const OUT_DIR = 'C:\\projects\\PizzaView\\public\\food';

const files = await fs.readdir(RAW_DIR);
for (const file of files) {
  if (!file.endsWith('.png')) continue;
  const id = file.replace(/\.png$/, '');
  const inPath = path.join(RAW_DIR, file);
  const outPath = path.join(OUT_DIR, `${id}.webp`);

  try {
    const { data, info } = await sharp(inPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Clean faint near-transparent fringe so zero light halo shows on dark mode
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 28) {
        data[i + 3] = 0;
      } else if (a < 180) {
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (lum > 185) {
          data[i + 3] = Math.round(a * 0.45);
        }
      }
    }

    await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
      .trim()
      .resize(560, 560, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
        kernel: sharp.kernel.lanczos3,
      })
      .webp({ quality: 92, alphaQuality: 98 })
      .toFile(outPath);

    console.log(`✓ Finalized real photo cutout: ${outPath}`);
  } catch (e) {
    console.log(`✗ Skip ${file}: ${e.message}`);
  }
}
