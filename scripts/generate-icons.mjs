import sharp from 'sharp';
import fs from 'node:fs/promises';

// Build an attractive realistic 3D wood-fired pizza logo icon using our real studio pizza cutout
const pizzaBuf = await sharp('public/food/pizza-margherita.webp')
  .resize(390, 390, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .modulate({ saturation: 1.16, brightness: 1.05 })
  .png()
  .toBuffer();

// Dark obsidian 3D squircle backdrop with subtle ember studio glow behind the realistic pizza
const backdropSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" fill="none">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="68%">
      <stop offset="0%" stop-color="#4A1412"/>
      <stop offset="55%" stop-color="#191518"/>
      <stop offset="100%" stop-color="#0B0B0D"/>
    </radialGradient>
    <linearGradient id="rim" x1="60" y1="40" x2="452" y2="472" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.65"/>
      <stop offset="50%" stop-color="#DC2626" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#7F1D1D" stop-opacity="0.4"/>
    </linearGradient>
    <radialGradient id="shadow" cx="50%" cy="54%" r="44%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="16" y="16" width="480" height="480" rx="124" fill="url(#bg)"/>
  <rect x="18" y="18" width="476" height="476" rx="122" stroke="url(#rim)" stroke-width="4"/>
  <circle cx="256" cy="272" r="215" fill="url(#shadow)"/>
</svg>`);

// Also create a crisp pure transparent realistic 3D pizza mark (no box) for clean navbar usage
await sharp('public/food/pizza-pepperoni-diavola.webp')
  .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .modulate({ saturation: 1.15, brightness: 1.06 })
  .png()
  .toFile('public/logo-mark.png');

const appIconBuf = await sharp(backdropSvg)
  .resize(512, 512)
  .composite([{ input: pizzaBuf, left: 61, top: 61 }])
  .png()
  .toBuffer();

await sharp(appIconBuf).resize(16, 16).png().toFile('public/favicon-16x16.png');
await sharp(appIconBuf).resize(32, 32).png().toFile('public/favicon-32x32.png');
await sharp(appIconBuf).resize(180, 180).png().toFile('public/apple-touch-icon.png');
await sharp(appIconBuf).resize(192, 192).png().toFile('public/icon-192.png');
await sharp(appIconBuf).resize(512, 512).png().toFile('public/icon-512.png');

// Generate OG cover with realistic pizza + PizzaView wordmark
const ogBackdrop = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <defs>
    <radialGradient id="g" cx="72%" cy="48%" r="72%">
      <stop offset="0%" stop-color="#4A1210"/>
      <stop offset="55%" stop-color="#141316"/>
      <stop offset="100%" stop-color="#09090B"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="90" y="290" fill="#F7F5F0" font-family="Georgia, serif" font-style="italic" font-size="112" letter-spacing="-2">PizzaView</text>
  <rect x="92" y="335" width="460" height="40" rx="20" fill="#DC2626" fill-opacity="0.22" stroke="#DC2626" stroke-opacity="0.6"/>
  <text x="322" y="360" text-anchor="middle" fill="#FCA5A5" font-family="Arial, sans-serif" font-weight="700" font-size="13" letter-spacing="3">900°F WOOD-FIRED STUDIO · 50 ITEMS</text>
</svg>`);

await sharp(ogBackdrop)
  .composite([{ input: pizzaBuf, left: 720, top: 120 }])
  .png()
  .toFile('public/og-cover.png');

// Remove old PV monogram SVG if unused and keep clean favicon.svg referencing crisp PNG or clean pizza icon
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <image href="/icon-512.png" width="512" height="512"/>
</svg>`;
await fs.writeFile('public/favicon.svg', faviconSvg);

console.log('Generated realistic 3D pizza logo-mark.png, favicons, and OG cover cleanly.');
