// Génère public/og.png (1200x630) depuis un SVG. Relancer avec : npm run og
import sharp from "sharp";

const etoiles = [
  [90, 80, 1.5], [240, 520, 1], [410, 110, 1], [980, 90, 1.5], [1110, 300, 1], [860, 560, 1],
  [150, 330, 1], [690, 60, 1], [1040, 480, 2, "#F9EB0C"], [520, 580, 1], [320, 230, 1], [760, 180, 1],
]
  .map(([x, y, r, c = "#EDEAE0"]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".8"/>`)
  .join("");

const coin = (x, y, dx, dy) =>
  `<path d="M${x + dx} ${y}H${x}V${y + dy}" fill="none" stroke="#EDEAE0" stroke-opacity=".35" stroke-width="2"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><radialGradient id="n" cx="72%" cy="28%" r="55%"><stop offset="0" stop-color="#001DFD" stop-opacity=".3"/><stop offset="1" stop-color="#001DFD" stop-opacity="0"/></radialGradient></defs>
  <rect width="1200" height="630" fill="#05071A"/>
  <rect width="1200" height="630" fill="url(#n)"/>
  ${etoiles}
  ${coin(30, 30, 40, 40)}${coin(1170, 30, -40, 40)}${coin(30, 600, 40, -40)}${coin(1170, 600, -40, -40)}
  <text x="600" y="210" text-anchor="middle" font-family="Consolas, monospace" font-size="22" letter-spacing="5" fill="#8A8FA8">SC. 01 / PRISE 1</text>
  <text x="600" y="350" text-anchor="middle" font-family="Impact, 'Arial Narrow', sans-serif" font-size="150" fill="#EDEAE0">MAËL, LE FILM</text>
  <rect x="560" y="390" width="80" height="4" fill="#F9EB0C"/>
  <text x="600" y="460" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="34" fill="#EDEAE0">Développeur web junior &amp; technicien informatique</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile("public/og.png");
console.log("public/og.png généré");
