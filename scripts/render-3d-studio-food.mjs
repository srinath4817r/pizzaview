import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = 'C:\\projects\\PizzaView\\public\\food';

function wrapSvg(body, size = 560) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <defs>
      <filter id="ds" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="14" stdDeviation="10" flood-color="#000000" flood-opacity="0.38"/>
      </filter>
      <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="darkCeramic" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3F3F46"/><stop offset="45%" stop-color="#222226"/><stop offset="100%" stop-color="#0D0D10"/>
      </linearGradient>
      <linearGradient id="cupCrimson" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#DC2626"/><stop offset="55%" stop-color="#991B1B"/><stop offset="100%" stop-color="#450A0A"/>
      </linearGradient>
      <linearGradient id="cupObsidian" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3F3F46"/><stop offset="50%" stop-color="#18181B"/><stop offset="100%" stop-color="#09090B"/>
      </linearGradient>
      <linearGradient id="goldFry" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stop-color="#FDE047"/><stop offset="45%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/>
      </linearGradient>
      <linearGradient id="periFry" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stop-color="#FB923C"/><stop offset="50%" stop-color="#DC2626"/><stop offset="100%" stop-color="#7F1D1D"/>
      </linearGradient>
      <linearGradient id="crustGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F5D08A"/><stop offset="55%" stop-color="#C88232"/><stop offset="100%" stop-color="#6E3B10"/>
      </linearGradient>
      <linearGradient id="cheeseMelt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FEF9C3"/><stop offset="60%" stop-color="#FACC15"/><stop offset="100%" stop-color="#CA8A04"/>
      </linearGradient>
      <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.42"/>
        <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.12"/>
        <stop offset="82%" stop-color="#FFFFFF" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.34"/>
      </linearGradient>
      <linearGradient id="kraft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#D9A875"/><stop offset="55%" stop-color="#B8824B"/><stop offset="100%" stop-color="#7E5128"/>
      </linearGradient>
    </defs>
    ${body}
  </svg>`);
}

function makeFries(type) {
  const isPeri = type === 'peri';
  const isTruffle = type === 'truffle';
  const isLoaded = type === 'loaded';
  const fryGrad = isPeri ? 'url(#periFry)' : 'url(#goldFry)';
  const sticks = [
    [-68,-110,-12,18,165],[-46,-132,-7,17,185],[-22,-148,-3,18,195],[4,-154,1,18,200],
    [30,-146,5,17,190],[54,-130,9,18,175],[74,-108,14,17,160],
    [-54,-98,-9,16,155],[-28,-118,-4,17,170],[0,-124,0,18,175],[26,-116,4,17,168],[52,-96,9,16,152]
  ];
  const cupColor = isPeri ? 'url(#cupCrimson)' : 'url(#cupObsidian)';

  if (isTruffle || isLoaded) {
    // Bowl style gourmet fries
    return wrapSvg(`
      <g filter="url(#ds)" transform="translate(280,295)">
        <ellipse cx="0" cy="48" rx="165" ry="72" fill="url(#darkCeramic)"/>
        <path d="M-165 48 C-165 130, 165 130, 165 48 Z" fill="#141418"/>
        <ellipse cx="0" cy="44" rx="152" ry="60" fill="#27272A"/>
        <g transform="translate(0,-8)">
          ${Array.from({length:20}, (_,i)=>{
            const ang = (i*18 - 170) * 0.45;
            const x = Math.sin(i*1.7)*92;
            const y = Math.cos(i*1.3)*26 - 10;
            return `<rect x="${x-9}" y="${y-62}" width="18" height="104" rx="5" fill="${fryGrad}" stroke="#78350F" stroke-opacity="0.35" transform="rotate(${ang},${x},${y})"/>`;
          }).join('')}
        </g>
        ${isLoaded ? `
          <path d="M-110 8 Q-60 -28 0 4 T108 6 Q70 46 0 42 T-110 8 Z" fill="url(#cheeseMelt)" opacity="0.94"/>
          ${[[-55,-8],[15,-14],[62,4],[-18,22],[42,20]].map(([jx,jy])=>`
            <circle cx="${jx}" cy="${jy}" r="13" fill="none" stroke="#15803D" stroke-width="5"/>
          `).join('')}
        ` : `
          ${Array.from({length:18}, (_,i)=>`<circle cx="${Math.sin(i*2.4)*95}" cy="${Math.cos(i*1.9)*28}" r="3.5" fill="#FEF3C7"/>`).join('')}
          ${Array.from({length:14}, (_,i)=>`<ellipse cx="${Math.cos(i*2.1)*85}" cy="${Math.sin(i*2.7)*22}" rx="4.5" ry="2.5" fill="#22C55E"/>`).join('')}
        `}
        <path d="M-165 48 C-165 112, 165 112, 165 48 C155 72, -155 72, -165 48 Z" fill="url(#darkCeramic)"/>
        <ellipse cx="0" cy="48" rx="165" ry="72" fill="none" stroke="#52525B" stroke-width="2.5"/>
      </g>
    `);
  }

  return wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      ${sticks.map(([x,y,rot,w,h])=>`
        <g transform="translate(${x},${y}) rotate(${rot})">
          <rect x="${-w/2}" y="0" width="${w}" height="${h}" rx="4" fill="${fryGrad}"/>
          <rect x="${-w/2+2}" y="3" width="${w*0.32}" height="${h-8}" rx="2" fill="#FFFFFF" opacity="0.28"/>
          ${isPeri ? `<circle cx="0" cy="24" r="2.2" fill="#7F1D1D" opacity="0.7"/><circle cx="3" cy="52" r="2" fill="#FEF08A" opacity="0.6"/>` : `<circle cx="0" cy="18" r="1.6" fill="#FFFFFF" opacity="0.85"/><circle cx="-2" cy="44" r="1.5" fill="#FFFFFF" opacity="0.7"/>`}
        </g>
      `).join('')}
      <!-- Sleek 3D Artisan Cup -->
      <path d="M-112 -22 Q0 28 112 -22 L84 156 Q0 178 -84 156 Z" fill="${cupColor}" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
      <path d="M-112 -22 Q0 28 112 -22 Q0 4 -112 -22 Z" fill="#FFFFFF" opacity="0.16"/>
      <circle cx="0" cy="68" r="22" fill="#B91C1C" stroke="#E5C07B" stroke-width="2"/>
      <text x="0" y="74" text-anchor="middle" fill="#FAF0D7" font-family="Georgia,serif" font-style="italic" font-size="16" font-weight="bold">PV</text>
    </g>
  `);
}

const ITEMS = {
  'side-classic-fries': makeFries('classic'),
  'side-peri-fries': makeFries('peri'),
  'side-truffle-fries': makeFries('truffle'),
  'side-loaded-fries': makeFries('loaded'),
  'side-potato-wedges': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,290)">
      <ellipse cx="0" cy="58" rx="168" ry="62" fill="url(#darkCeramic)" stroke="#52525B" stroke-width="2"/>
      ${[[-70,12,-28],[ -28,-8,-12],[18,-18,8],[66,4,26],[-42,32,-18],[12,26,4],[54,32,20]].map(([x,y,rot])=>`
        <g transform="translate(${x},${y}) rotate(${rot})">
          <path d="M-38 24 C-18 -36, 26 -36, 42 22 C16 32, -16 32, -38 24 Z" fill="url(#goldFry)" stroke="#78350F" stroke-width="2"/>
          <path d="M-34 23 C-14 30, 14 30, 38 22" stroke="#573114" stroke-width="5" stroke-linecap="round"/>
          <circle cx="-6" cy="-4" r="2.6" fill="#22C55E"/><circle cx="10" cy="4" r="2.4" fill="#22C55E"/>
        </g>
      `).join('')}
    </g>
  `),
  'side-garlic-breadsticks': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,290)">
      ${[-72,-36,0,36,72].map((y,i)=>`
        <g transform="translate(${(i%2)*10-5},${y}) rotate(${(i-2)*3})">
          <rect x="-148" y="-20" width="296" height="40" rx="19" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="1.5"/>
          <rect x="-132" y="-12" width="264" height="16" rx="8" fill="url(#cheeseMelt)" opacity="0.88"/>
          <circle cx="-60" cy="-4" r="3" fill="#16A34A"/><circle cx="15" cy="-2" r="3" fill="#16A34A"/><circle cx="85" cy="-5" r="3" fill="#16A34A"/>
        </g>
      `).join('')}
    </g>
  `),
  'side-garlic-knots': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <ellipse cx="0" cy="54" rx="166" ry="62" fill="url(#darkCeramic)" stroke="#52525B" stroke-width="2"/>
      ${[[-74,6],[-12,-22],[62,4],[-42,38],[34,36]].map(([x,y],i)=>`
        <g transform="translate(${x},${y}) rotate(${i*28-30})">
          <ellipse rx="46" ry="34" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="1.8"/>
          <path d="M-24 -8 Q0 18 24 -8" fill="none" stroke="#6E3B10" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="-10" cy="-12" rx="14" ry="8" fill="#FEF08A" opacity="0.45"/>
          <circle cx="8" cy="-4" r="3" fill="#22C55E"/><circle cx="-12" cy="8" r="2.8" fill="#22C55E"/>
        </g>
      `).join('')}
    </g>
  `),
  'side-mozzarella-sticks': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,290)">
      ${[[-58,-48,-18],[-12,-60,-4],[44,-46,14],[-42,8,-8],[16,12,10],[54,48,22]].map(([x,y,rot])=>`
        <g transform="translate(${x},${y}) rotate(${rot})">
          <rect x="-86" y="-20" width="172" height="40" rx="18" fill="url(#crustGold)" stroke="#78350F" stroke-width="2"/>
          <rect x="-76" y="-12" width="152" height="10" rx="5" fill="#FDE68A" opacity="0.55"/>
        </g>
      `).join('')}
      <!-- Marinara Dipping Cup -->
      <g transform="translate(95,78)">
        <ellipse cx="0" cy="24" rx="48" ry="18" fill="#18181B"/>
        <ellipse cx="0" cy="0" rx="52" ry="22" fill="#27272A" stroke="#52525B" stroke-width="2"/>
        <ellipse cx="0" cy="0" rx="44" ry="16" fill="#B91C1C"/>
        <circle cx="-8" cy="-2" r="3" fill="#22C55E"/>
      </g>
    </g>
  `),
  'sub-meatball': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,290) rotate(-8)">
      <rect x="-178" y="-54" width="356" height="114" rx="54" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="2"/>
      <ellipse cx="0" cy="-14" rx="164" ry="30" fill="#991B1B"/>
      ${[-95,-32,32,95].map(x=>`
        <circle cx="${x}" cy="-14" r="30" fill="#5C2014" stroke="#3E1108" stroke-width="2"/>
        <ellipse cx="${x-6}" cy="-24" rx="12" ry="7" fill="#DC2626" opacity="0.7"/>
      `).join('')}
      <path d="M-138 -28 Q-80 -48 -20 -24 T90 -26 T140 -18 Q90 8 20 -4 T-138 -28 Z" fill="url(#cheeseMelt)" opacity="0.92"/>
      <circle cx="-54" cy="-22" r="4" fill="#22C55E"/><circle cx="48" cy="-18" r="4" fill="#22C55E"/>
    </g>
  `),
  'sub-pesto-focaccia': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,290)">
      <g transform="translate(-24,-22) rotate(-6)">
        <path d="M-135 32 L135 32 L98 -44 L-112 -44 Z" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="2"/>
        <rect x="-126" y="4" width="252" height="14" rx="6" fill="#22C55E"/>
        <rect x="-122" y="-10" width="244" height="14" rx="6" fill="#DC2626"/>
        <rect x="-124" y="-22" width="248" height="14" rx="6" fill="#FEF9C3"/>
      </g>
      <g transform="translate(28,42) rotate(5)">
        <path d="M-135 32 L135 32 L98 -44 L-112 -44 Z" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="2"/>
        <rect x="-126" y="4" width="252" height="14" rx="6" fill="#16A34A"/>
        <rect x="-124" y="-12" width="248" height="14" rx="6" fill="#FEF08A"/>
      </g>
    </g>
  `),
  'side-chicken-sliders': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      ${[-78, 78].map((x,i)=>`
        <g transform="translate(${x},${i===0?-16:18})">
          <ellipse cx="0" cy="44" rx="74" ry="22" fill="#D99B52"/>
          <rect x="-72" y="14" width="144" height="28" rx="12" fill="#9A3412"/>
          <path d="M-70 16 L0 30 L70 16 L70 6 L-70 6 Z" fill="url(#cheeseMelt)"/>
          <ellipse cx="0" cy="4" rx="72" ry="12" fill="#22C55E"/>
          <path d="M-76 2 C-76 -52, 76 -52, 76 2 Z" fill="url(#crustGold)" stroke="#78350F" stroke-width="1.5"/>
          <circle cx="-22" cy="-22" r="2.2" fill="#FEF3C7"/><circle cx="14" cy="-28" r="2.2" fill="#FEF3C7"/><circle cx="32" cy="-14" r="2.2" fill="#FEF3C7"/>
        </g>
      `).join('')}
    </g>
  `),
  'side-bruschetta': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <rect x="-182" y="18" width="364" height="44" rx="12" fill="#451A03" stroke="#78350F" stroke-width="2"/>
      ${[-102, 0, 102].map((x,i)=>`
        <g transform="translate(${x},${i===1?-12:0}) rotate(${(i-1)*5})">
          <ellipse cx="0" cy="14" rx="56" ry="24" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="2"/>
          <circle cx="-16" cy="4" r="10" fill="#DC2626"/><circle cx="12" cy="8" r="11" fill="#EF4444"/>
          <circle cx="-2" cy="-4" r="9" fill="#B91C1C"/><circle cx="20" cy="-2" r="8" fill="#DC2626"/>
          <ellipse cx="0" cy="-10" rx="14" ry="6" fill="#22C55E" transform="rotate(-24)"/>
        </g>
      `).join('')}
    </g>
  `),
  'drink-choco-shake': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-76 -110 L76 -110 L52 150 Q0 172 -52 150 Z" fill="#3B1A10" stroke="rgba(255,255,255,0.28)" stroke-width="2.5"/>
      <path d="M-66 -96 L66 -96 L46 142 Q0 160 -46 142 Z" fill="#5C2818"/>
      <path d="M-76 -110 L76 -110 L52 150 Q0 172 -52 150 Z" fill="url(#glassBody)"/>
      <!-- Whipped Cream Dome + Chocolate Drizzle -->
      <path d="M-72 -106 C-74 -158, 74 -158, 72 -106 Z" fill="#FFFBEB"/>
      <path d="M-44 -144 C-38 -182, 38 -182, 44 -144 Z" fill="#FFFFFF"/>
      <path d="M-38 -155 Q0 -120 38 -150" fill="none" stroke="#451A03" stroke-width="8" stroke-linecap="round"/>
      <line x1="22" y1="-195" x2="8" y2="-95" stroke="#18181B" stroke-width="10" stroke-linecap="round"/>
    </g>
  `),
  'drink-strawberry-shake': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-76 -110 L76 -110 L52 150 Q0 172 -52 150 Z" fill="#F472B6" stroke="rgba(255,255,255,0.32)" stroke-width="2.5"/>
      <path d="M-66 -96 L66 -96 L46 142 Q0 160 -46 142 Z" fill="#FB7185"/>
      <path d="M-76 -110 L76 -110 L52 150 Q0 172 -52 150 Z" fill="url(#glassBody)"/>
      <path d="M-72 -106 C-74 -158, 74 -158, 72 -106 Z" fill="#FFF1F2"/>
      <path d="M-44 -144 C-38 -182, 38 -182, 44 -144 Z" fill="#FFFFFF"/>
      <path d="M26 -152 C42 -175, 62 -154, 48 -132 C38 -118, 22 -136, 26 -152 Z" fill="#E11D48"/>
      <line x1="-22" y1="-195" x2="-8" y2="-95" stroke="#F43F5E" stroke-width="10" stroke-linecap="round"/>
    </g>
  `),
  'drink-iced-coffee': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-74 -115 L74 -115 L58 148 Q0 168 -58 148 Z" fill="#78350F" stroke="rgba(255,255,255,0.3)" stroke-width="2.5"/>
      <path d="M-68 -100 Q0 -75 68 -100 L60 14 Q0 -10 -60 14 Z" fill="#FDE68A" opacity="0.65"/>
      ${[[-26,-62],[18,-72],[-8,-24],[24,-18]].map(([x,y])=>`
        <rect x="${x}" y="${y}" width="32" height="32" rx="6" fill="#FFFFFF" opacity="0.45" transform="rotate(15,${x},${y})"/>
      `).join('')}
      <path d="M-74 -115 L74 -115 L58 148 Q0 168 -58 148 Z" fill="url(#glassBody)"/>
      <line x1="20" y1="-185" x2="6" y2="-95" stroke="#27272A" stroke-width="9" stroke-linecap="round"/>
    </g>
  `),
  'drink-peach-tea': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-74 -115 L74 -115 L54 148 Q0 168 -54 148 Z" fill="#EA580C" stroke="rgba(255,255,255,0.3)" stroke-width="2.5"/>
      <path d="M-66 -95 L66 -95 L48 140 Q0 156 -48 140 Z" fill="#FDBA74" opacity="0.55"/>
      ${[[-28,-64],[14,-70],[0,-22]].map(([x,y])=>`
        <rect x="${x}" y="${y}" width="30" height="30" rx="6" fill="#FFFFFF" opacity="0.48" transform="rotate(-12,${x},${y})"/>
      `).join('')}
      <circle cx="-46" cy="-115" r="28" fill="#FACC15" stroke="#FEF08A" stroke-width="4"/>
      <ellipse cx="24" cy="-118" rx="18" ry="9" fill="#16A34A" transform="rotate(-30,24,-118)"/>
      <path d="M-74 -115 L74 -115 L54 148 Q0 168 -54 148 Z" fill="url(#glassBody)"/>
    </g>
  `),
  'drink-lime-mojito': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-70 -122 L70 -122 L52 148 Q0 168 -52 148 Z" fill="#A7F3D0" fill-opacity="0.72" stroke="rgba(255,255,255,0.38)" stroke-width="2.5"/>
      <circle cx="-18" cy="-35" r="24" fill="#22C55E" stroke="#DCFCE7" stroke-width="4"/>
      <circle cx="22" cy="35" r="22" fill="#16A34A" stroke="#DCFCE7" stroke-width="4"/>
      <ellipse cx="-16" cy="-90" rx="22" ry="11" fill="#15803D" transform="rotate(-25,-16,-90)"/>
      <ellipse cx="18" cy="-120" rx="20" ry="10" fill="#22C55E" transform="rotate(20,18,-120)"/>
      ${[[-28,-66],[14,-60],[-12,8],[16,74]].map(([x,y])=>`
        <rect x="${x}" y="${y}" width="28" height="28" rx="6" fill="#FFFFFF" opacity="0.52" transform="rotate(22,${x},${y})"/>
      `).join('')}
      <path d="M-70 -122 L70 -122 L52 148 Q0 168 -52 148 Z" fill="url(#glassBody)"/>
      <line x1="28" y1="-186" x2="10" y2="-95" stroke="#18181B" stroke-width="8" stroke-linecap="round"/>
    </g>
  `),
  'drink-blood-orange': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-74 -115 L74 -115 L54 148 Q0 168 -54 148 Z" fill="#DC2626" stroke="rgba(255,255,255,0.32)" stroke-width="2.5"/>
      <path d="M-66 -95 L66 -95 L48 140 Q0 156 -48 140 Z" fill="#FB923C" opacity="0.5"/>
      <circle cx="48" cy="-115" r="30" fill="#B91C1C" stroke="#FDBA74" stroke-width="4"/>
      ${[[-28,-62],[12,-68],[0,-18],[-18,45]].map(([x,y])=>`
        <rect x="${x}" y="${y}" width="28" height="28" rx="6" fill="#FFFFFF" opacity="0.45" transform="rotate(14,${x},${y})"/>
      `).join('')}
      <path d="M-74 -115 L74 -115 L54 148 Q0 168 -54 148 Z" fill="url(#glassBody)"/>
    </g>
  `),
  'dessert-tiramisu': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <path d="M-94 -74 L94 -74 L74 114 Q0 134 -74 114 Z" fill="#FFFBEB" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>
      <rect x="-86" y="10" width="172" height="32" rx="6" fill="#78350F"/>
      <rect x="-82" y="54" width="164" height="32" rx="6" fill="#451A03"/>
      <ellipse cx="0" cy="-74" rx="94" ry="26" fill="#451A03"/>
      ${[[-40,-74],[0,-84],[40,-72],[-20,-64],[22,-64]].map(([x,y])=>`
        <circle cx="${x}" cy="${y}" r="16" fill="#5C2818"/>
      `).join('')}
      <path d="M-94 -74 L94 -74 L74 114 Q0 134 -74 114 Z" fill="url(#glassBody)"/>
    </g>
  `),
  'dessert-lava-cake': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <ellipse cx="0" cy="64" rx="164" ry="52" fill="url(#darkCeramic)" stroke="#52525B" stroke-width="2"/>
      <path d="M-84 48 L-68 -58 Q0 -76 68 -58 L84 48 Q0 72 -84 48 Z" fill="#2B140C" stroke="#180A05" stroke-width="2"/>
      <ellipse cx="0" cy="-58" rx="68" ry="22" fill="#451A03"/>
      <!-- Molten Ganache Flow -->
      <path d="M-28 -52 C-18 -18, -42 18, -12 58 C12 72, 46 66, 62 52 C42 22, 18 -18, 28 -52 Z" fill="#7C2D12"/>
      <ellipse cx="0" cy="-58" rx="34" ry="11" fill="#9A3412"/>
      <circle cx="-22" cy="-58" r="2.5" fill="#FFFFFF" opacity="0.7"/><circle cx="18" cy="-54" r="2.5" fill="#FFFFFF" opacity="0.7"/>
    </g>
  `),
  'dessert-nutella-calzone': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295) rotate(-5)">
      <path d="M-162 42 C-122 -78, 122 -78, 162 42 C84 74, -84 74, -162 42 Z" fill="url(#crustGold)" stroke="#5C2D0C" stroke-width="2"/>
      <path d="M-110 -8 Q-55 24 0 -10 T110 -6" fill="none" stroke="#3B1A10" stroke-width="11" stroke-linecap="round"/>
      <path d="M-92 18 Q-30 44 40 16 T96 22" fill="none" stroke="#451A03" stroke-width="9" stroke-linecap="round"/>
      ${Array.from({length:18}, (_,i)=>`<circle cx="${Math.sin(i*2.1)*95}" cy="${Math.cos(i*1.7)*22}" r="2.8" fill="#FFFFFF" opacity="0.85"/>`).join('')}
    </g>
  `),
  'dessert-cheesecake': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,295)">
      <rect x="-82" y="-76" width="164" height="196" rx="26" fill="#FFFBEB" stroke="rgba(255,255,255,0.4)" stroke-width="3"/>
      <rect x="-76" y="64" width="152" height="48" rx="14" fill="#B45309"/>
      <rect x="-76" y="-56" width="152" height="32" rx="10" fill="#D97706"/>
      <rect x="-44" y="-114" width="88" height="48" rx="8" fill="#92400E" stroke="#F59E0B" stroke-width="2" transform="rotate(-12,0,-90)"/>
      <rect x="-82" y="-76" width="164" height="196" rx="26" fill="url(#glassBody)"/>
    </g>
  `),
  'hero-pizza-box': wrapSvg(`
    <g filter="url(#ds)" transform="translate(280,320)">
      <!-- Bottom Box Base -->
      <polygon points="-190,40 0,130 190,40 0,-36" fill="url(#kraft)" stroke="#6B421E" stroke-width="2.5"/>
      <polygon points="-190,40 0,130 0,162 -190,72" fill="#9A6838" stroke="#5A3616" stroke-width="2"/>
      <polygon points="190,40 0,130 0,162 190,72" fill="#7D5028" stroke="#5A3616" stroke-width="2"/>
      <!-- Open Hinged Top Lid -->
      <polygon points="-190,40 0,-36 -18,-196 -208,-116" fill="#CFA06E" stroke="#6B421E" stroke-width="2.5" opacity="0.96"/>
      <text x="-95" y="-68" text-anchor="middle" fill="#7F1D1D" font-family="Georgia,serif" font-style="italic" font-size="24" font-weight="bold" transform="rotate(-22,-95,-68)">PizzaView</text>
    </g>
  `, 580),
};

await fs.mkdir(OUT_DIR, { recursive: true });
for (const [id, svgBuf] of Object.entries(ITEMS)) {
  const outPath = path.join(OUT_DIR, `${id}.webp`);
  await sharp(svgBuf, { density: 280 })
    .trim()
    .resize(560, 560, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(outPath);
  console.log(`✓ ${outPath}`);
}
