import sharp from 'sharp';

await sharp('public/food/side-classic-fries.webp')
  .flop()
  .modulate({ saturation: 1.38, brightness: 0.96, hue: -10 })
  .webp({ quality: 92, alphaQuality: 98 })
  .toFile('public/food/side-peri-fries.webp');
console.log('✓ Fixed side-peri-fries.webp');

const svg = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 580" width="580" height="580">' +
    '<defs><linearGradient id="k" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#D9A875"/><stop offset="100%" stop-color="#7E5128"/>' +
    '</linearGradient></defs>' +
    '<g transform="translate(290,330)">' +
    '<polygon points="-190,40 0,130 190,40 0,-36" fill="url(#k)" stroke="#6B421E" stroke-width="2.5"/>' +
    '<polygon points="-190,40 0,130 0,162 -190,72" fill="#9A6838"/>' +
    '<polygon points="190,40 0,130 0,162 190,72" fill="#7D5028"/>' +
    '<polygon points="-190,40 0,-36 -18,-196 -208,-116" fill="#CFA06E" stroke="#6B421E" stroke-width="2.5"/>' +
    '<text x="-95" y="-68" text-anchor="middle" fill="#7F1D1D" font-family="Georgia,serif" font-style="italic" font-size="24" font-weight="bold" transform="rotate(-22,-95,-68)">PizzaView</text>' +
    '</g></svg>'
);
await sharp(svg, { density: 260 })
  .trim()
  .resize(560, 560, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .webp({ quality: 92, alphaQuality: 98 })
  .toFile('public/food/hero-pizza-box.webp');
console.log('✓ Fixed hero-pizza-box.webp');
