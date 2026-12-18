import { apps } from './catalog.js';
import { glyphs } from './store-glyphs.js';

// Highlight, midtone and shadow stops. Each industry has its own range of
// related hues. Tone choice is part of the artwork and independent of rank.
const palettes = {
  'Real estate': [
    '76c8ff 337bf2 1837b9', 'beb3ff 8064ef 4428af', '69e3fc 219bd9 1042a8',
    '83aaff 535ce7 312092', '6ae5e5 109abc 075679', '95bbdf 4675b7 142e67'
  ],
  Logistics: [
    'ffbf7b f57932 c33517', 'ffa398 ef5153 b11e3d', 'ffca6b f3922e a64616',
    'ff9964 ec5634 b1262d', 'ffaabb e45077 902747', 'c3aaca 926179 562944'
  ],
  Construction: [
    'ffe171 eda020 b25b09','ffbc64 e77a1b 9f3d13','ced3da 7d8da0 35445f',
    'ffcd98 cd7944 88452a','f8d15a ca931f 8a5b08','a3c2cd 52778a 27394b'
  ],
  'Auto dealerships': [
    '67efe0 0cafab 036072','7ae2ff 1a9dd5 0a4385','a4e8df 32aa96 075d52',
    '8bc1eb 4977a5 143453','86f5c3 1bb486 016352','68d1ed 1b95aa 0c506c'
  ],
  'Cross-industry':['9ab6ff 607af4 2a319f','c7bfff 8971de 423397','84d6f6 488cd3 1d417d','8aa8cd 536285 292e53'],
  Manufacturing:['94c6ed 547ca7 1c365a','bbc3d7 778598 3b4254','6bcedb 308ca1 144457','a1d8ff 5087cc 244071'],
  'Architecture firms':['cda7ff 8d61ef 4820ae','a5b3fc 7778e0 423696','ffaee9 bc60c5 702e90','cdb5e9 936cb7 533980'],
  Energy:['ffdf58 f6a125 b9500c','ffb174 ef6433 ad2e24','f4d97c c19b2c 805b0b','ffc09b e1794c 90382c'],
  'Facilities management':['7deac7 21a795 055659','81cee3 398ca3 1d435f','b4efc5 61b284 20705a','9ad6ff 468bbf 244474'],
  'Golf courses':['b3ee87 56b657 176337','7ee6c5 25aa80 065444','d2ef8b 88b43e 477015','89d6a4 43966b 1b4a42'],
  'Wealth management':['aac8ff 5082c8 112e74','76d6eb 308fac 184674','bcb5fe 786cbc 302b70','a5b3cc 62769a 263554'],
  Hospitality:['ffac92 f35d58 a82b46','ffabcc ec628a a42a64','f6a9d0 c75791 7e2258','ffbc88 e3744b a93723'],
  'Legal services':['b2b1ff 7068cb 2e2776','cfb4f5 9268cc 573481','dca3e2 aa5db6 582e70','b1b1da 70699b 353255']
};
const industryById=new Map(apps.map(app=>[app.id,app.industry]));
const tile='M32 0C46.5 0 53 0 58.6 5.4S64 17.5 64 32C64 46.5 64 53 58.6 58.6S46.5 64 32 64C17.5 64 11 64 5.4 58.6S0 46.5 0 32C0 17.5 0 11 5.4 5.4S17.5 0 32 0Z';
let serial=0;

export function appIcon(id) {
  const [tone,glyph]=glyphs[id];
  const [high,mid,low]=palettes[industryById.get(id)][tone].split(' ');
  // The same icon can be present on several shelves and in two dialogs.
  const key='os-art-'+(++serial);
  return `<span class="os-app-icon" style="--light-icon:#${high}" aria-hidden="true">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" focusable="false">
      <defs>
        <linearGradient id="${key}" x1=".22" y1="0" x2=".75" y2="1">
          <stop stop-color="#${high}"/><stop offset=".46" stop-color="#${mid}"/><stop offset="1" stop-color="#${low}"/>
        </linearGradient>
        <radialGradient id="${key}-light" cx=".15" cy="0" r=".98">
          <stop stop-color="white" stop-opacity=".22"/><stop offset=".65" stop-color="white" stop-opacity="0"/>
          <stop offset="1" stop-color="white" stop-opacity=".035"/>
        </radialGradient>
      </defs>
      <path d="${tile}" fill="url(#${key})"/>
      <path d="${tile}" transform="translate(.45 .45) scale(.986)" fill="url(#${key}-light)" stroke="white" stroke-opacity=".22" stroke-width=".9"/>
      <g class="os-glyph" color="#${low}" fill="white" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>
    </svg></span>`;
}

const shapes={
  next:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  expand:'<path d="M14 4h6v6m-6 0 6-6M4 14v6h6m0-6-6 6"/>',
  check:'<path d="m4 13 5 5L20 6"/>',
  star:'<path d="M12 2.75l2.87 5.85 6.46.94-4.68 4.57 1.1 6.42L12 17.49l-5.75 3.04 1.1-6.42-4.68-4.57 6.46-.94Z"/>',
  list:'<path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11"/>',
  chart:'<path d="M5 19v-6m7 6V5m7 14V9"/>',
  play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
  'App Store':'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
  'Role playbooks':'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/>',
  'Saved workflows':'<path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5z"/>',
  Runs:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 5.7 5.7"/>',
  more:'<path d="m6 9 6 6 6-6"/>',
  back:'<path d="m15 5-7 7 7 7"/>',
  teams:'<path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>'
};
export const storeSymbol=name=>`<svg class="os-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shapes[name]}</svg>`;
