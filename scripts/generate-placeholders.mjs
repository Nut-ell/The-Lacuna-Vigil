import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const assetRoot = join(root, "public", "assets");
const promptRoot = join(root, "prompts");

const ensure = (path) => mkdirSync(path, { recursive: true });
const escapeXml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const write = (relative, content) => {
  const file = join(root, relative);
  ensure(dirname(file));
  writeFileSync(file, content, "utf8");
};

const palette = {
  black: "#08070c",
  near: "#121018",
  ivory: "#f0eadf",
  silver: "#c8ccd2",
  crimson: "#bd344d",
  wine: "#6f1b35",
  ice: "#8fd7ff",
  violet: "#9989dc",
  green: "#89d9bd",
  gold: "#d5ba73",
};

const svg = (width, height, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <defs>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.48"/>
    </filter>
    <pattern id="grain" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M0 10h60M10 0v60M0 36h60M37 0v60" stroke="#ffffff" stroke-opacity="0.025" stroke-width="1"/>
    </pattern>
    ${defs}
  </defs>
  ${body}
</svg>
`;

const panel = (width, height, accent, title, subtitle = "") => svg(
  width,
  height,
  `
  <rect width="${width}" height="${height}" fill="${palette.black}"/>
  <rect width="${width}" height="${height}" fill="url(#grain)"/>
  <path d="M0 ${height * 0.66} C${width * 0.2} ${height * 0.48}, ${width * 0.34} ${height * 0.86}, ${width * 0.58} ${height * 0.63} S${width * 0.88} ${height * 0.36}, ${width} ${height * 0.46} V${height} H0Z" fill="${accent}" opacity=".16"/>
  <path d="M${width * 0.08} ${height * 0.17} H${width * 0.92} M${width * 0.08} ${height * 0.83} H${width * 0.92}" stroke="${palette.ivory}" stroke-opacity=".2"/>
  <rect x="${width * 0.055}" y="${height * 0.07}" width="${width * 0.89}" height="${height * 0.86}" rx="18" fill="none" stroke="${accent}" stroke-opacity=".55" filter="url(#softShadow)"/>
  <circle cx="${width * 0.5}" cy="${height * 0.43}" r="${Math.min(width, height) * 0.18}" fill="none" stroke="${palette.ivory}" stroke-opacity=".13"/>
  <path d="M${width * 0.5} ${height * 0.21} L${width * 0.58} ${height * 0.47} L${width * 0.42} ${height * 0.47}Z" fill="${accent}" opacity=".42"/>
  <text x="${width / 2}" y="${height * 0.54}" text-anchor="middle" font-family="Georgia, serif" font-size="${Math.max(20, width * 0.05)}" fill="${palette.ivory}">${escapeXml(title)}</text>
  <text x="${width / 2}" y="${height * 0.61}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="${Math.max(10, width * 0.022)}" fill="${palette.silver}" opacity=".82">${escapeXml(subtitle)}</text>
`,
);

const emblem = (name, accent, motif) => svg(
  256,
  256,
  `
  <rect width="256" height="256" rx="42" fill="${palette.near}"/>
  <rect x="20" y="20" width="216" height="216" rx="34" fill="none" stroke="${accent}" stroke-width="3" opacity=".72"/>
  <circle cx="128" cy="128" r="78" fill="${accent}" opacity=".12"/>
  <path d="${motif}" fill="none" stroke="${palette.ivory}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M52 204 H204" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  <text x="128" y="232" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="16" fill="${palette.silver}">${escapeXml(name)}</text>
`,
);

const iconSvg = (accent, body) => svg(
  64,
  64,
  `
  <rect x="4" y="4" width="56" height="56" rx="16" fill="${palette.near}" stroke="${accent}" stroke-width="2"/>
  ${body}
`,
);

const portrait = (name, accent, index, type = "student") => {
  const hair = ["#24202b", "#3c2430", "#222b3b", "#362d44"][index % 4];
  const secondary = [palette.ice, palette.gold, palette.violet, palette.green][index % 4];
  const label = name.split(" ").slice(0, 2).join(" ");
  return svg(
    640,
    800,
    `
    <rect width="640" height="800" fill="${palette.black}"/>
    <rect width="640" height="800" fill="url(#grain)"/>
    <path d="M0 560 C120 470, 210 640, 350 520 S520 370, 640 430 V800 H0Z" fill="${accent}" opacity=".18"/>
    <rect x="44" y="44" width="552" height="712" rx="34" fill="none" stroke="${accent}" stroke-width="4" opacity=".72"/>
    <circle cx="320" cy="270" r="${type === "boss" ? 138 : 112}" fill="${hair}" stroke="${accent}" stroke-width="5"/>
    <path d="M${type === "enemy" ? 190 : 232} 300 C240 180, 420 180, ${type === "enemy" ? 452 : 408} 300 C390 350, 250 350, ${type === "enemy" ? 190 : 232} 300Z" fill="${accent}" opacity="${type === "boss" ? ".55" : ".42"}"/>
    <path d="M220 590 C240 430, 400 430, 420 590 L470 744 H170Z" fill="${palette.near}" stroke="${accent}" stroke-width="4"/>
    <path d="M250 474 H390 M270 520 H370" stroke="${secondary}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
    <path d="M166 130 H474 M128 672 H512" stroke="${palette.ivory}" stroke-opacity=".18" stroke-width="2"/>
    <text x="320" y="690" text-anchor="middle" font-family="Georgia, serif" font-size="36" fill="${palette.ivory}">${escapeXml(label)}</text>
    <text x="320" y="728" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="18" fill="${palette.silver}" opacity=".8">${escapeXml(type.toUpperCase())} PLACEHOLDER</text>
  `,
  );
};

const cardArt = (id, index) => {
  const accents = [palette.crimson, palette.ice, palette.violet, palette.green, palette.gold];
  const accent = accents[index % accents.length];
  return svg(
    420,
    600,
    `
    <rect width="420" height="600" rx="22" fill="${palette.black}"/>
    <rect width="420" height="600" fill="url(#grain)" opacity=".8"/>
    <rect x="24" y="24" width="372" height="552" rx="20" fill="none" stroke="${accent}" stroke-width="3" opacity=".62"/>
    <path d="M44 390 C120 300, 170 448, 250 345 S340 225, 396 286 V576 H44Z" fill="${accent}" opacity=".16"/>
    <circle cx="210" cy="230" r="88" fill="none" stroke="${palette.ivory}" stroke-opacity=".14" stroke-width="4"/>
    <path d="M210 122 L248 252 H172Z" fill="${accent}" opacity=".5"/>
    <path d="M92 96 H328 M92 504 H328" stroke="${palette.ivory}" stroke-opacity=".22"/>
    <text x="210" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="25" fill="${palette.ivory}">${escapeXml(id.replaceAll("-", " "))}</text>
    <text x="210" y="360" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" fill="${palette.silver}">CARD ART PLACEHOLDER</text>
  `,
  );
};

const relicSvg = (name, accent) => svg(
  180,
  180,
  `
  <rect width="180" height="180" rx="34" fill="${palette.near}"/>
  <rect x="16" y="16" width="148" height="148" rx="28" fill="none" stroke="${accent}" stroke-width="3"/>
  <circle cx="90" cy="90" r="42" fill="${accent}" opacity=".22"/>
  <path d="M90 38 L108 86 L90 142 L72 86Z" fill="${palette.ivory}" opacity=".86"/>
  <path d="M44 90 H136" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
  <text x="90" y="160" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" fill="${palette.silver}">${escapeXml(name.slice(0, 18))}</text>
`,
);

const frameSvg = (type, accent) => svg(
  420,
  600,
  `
  <rect width="420" height="600" rx="22" fill="none"/>
  <rect x="14" y="14" width="392" height="572" rx="24" fill="none" stroke="${accent}" stroke-width="5"/>
  <rect x="34" y="34" width="352" height="532" rx="18" fill="none" stroke="${palette.ivory}" stroke-opacity=".22" stroke-width="2"/>
  <path d="M56 92 H364 M56 508 H364" stroke="${accent}" stroke-width="3" opacity=".76"/>
  <text x="210" y="552" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="${palette.ivory}">${escapeXml(type.toUpperCase())}</text>
`,
);

const uiFrame = (name, accent) => svg(
  360,
  120,
  `
  <rect width="360" height="120" rx="16" fill="${palette.near}"/>
  <rect x="8" y="8" width="344" height="104" rx="12" fill="none" stroke="${accent}" stroke-width="2"/>
  <path d="M24 60 H336" stroke="${palette.ivory}" stroke-opacity=".14"/>
  <text x="180" y="68" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="${palette.ivory}">${escapeXml(name)}</text>
`,
);

const writeAssetReadme = () => {
  write(
    "public/assets/README.md",
    `# The Lacuna Vigil Placeholder Assets

These SVG files are original in-project production placeholders for the playable prototype.

Replace files in-place to upgrade art without code changes. Keep the same filenames and dimensions where possible:

- \`logo/\`
- \`backgrounds/\`
- \`factions/\`
- \`characters/\`
- \`enemies/\`
- \`bosses/\`
- \`cards/\`
- \`icons/\`
- \`relics/\`
- \`ui/\`
- \`card-frames/\`

Future illustration prompts live in \`/prompts\`.
`,
  );
};

const factionData = [
  ["vermilion", "Covenant", palette.crimson, "M128 48 L162 126 L128 208 L94 126 Z M82 126 H174"],
  ["ivory", "Ledger", palette.ivory, "M82 62 H174 V194 H82 Z M104 92 H152 M104 122 H152 M104 152 H142"],
  ["hollow", "Canticle", palette.violet, "M78 142 C104 72, 152 72, 178 142 M96 150 C118 186, 138 186, 160 150 M128 54 V202"],
  ["umbral", "Prism", "#8fa8ff", "M128 48 L198 128 L128 208 L58 128 Z M128 48 V208 M58 128 H198"],
];

const characters = [
  ["serin-vow", "Serin Vow", palette.crimson],
  ["caldra-morrow", "Caldra Morrow", palette.crimson],
  ["irix-thorne", "Irix Thorne", palette.crimson],
  ["len-vale", "Len Vale", palette.ivory],
  ["orielle-scriptor", "Orielle Scriptor", palette.ivory],
  ["mael-voss", "Mael Voss", palette.ivory],
  ["ysra-bell", "Ysra Bell", palette.violet],
  ["corven-lilt", "Corven Lilt", palette.violet],
  ["ansel-wane", "Ansel Wane", palette.violet],
  ["nara-vey", "Nara Vey", "#8fa8ff"],
  ["sil-lumen", "Sil Lumen", "#8fa8ff"],
  ["eto-kade", "Eto Kade", "#8fa8ff"],
];

const normalEnemies = [
  ["lantern-husk", "Lantern Husk"],
  ["ink-hound", "Ink-Hound"],
  ["margin-wraith", "Margin Wraith"],
  ["bell-orphan", "Bell Orphan"],
  ["mirror-truant", "Mirror Truant"],
  ["chalk-seraph", "Chalk Seraph"],
  ["red-mask", "Red Mask Initiate"],
  ["library-eel", "Library Eel"],
  ["static-prefect", "Static Prefect"],
  ["wax-centurion", "Wax Centurion"],
  ["white-room-echo", "White Room Echo"],
  ["astral-moth", "Astral Moth"],
];

const eliteEnemies = [
  ["duel-chapel-proctor", "Duel Chapel Proctor"],
  ["sealed-librarian", "Sealed Librarian"],
  ["organ-without-keys", "Organ Without Keys"],
  ["parallax-dean", "Parallax Dean"],
];

const bosses = [
  ["rector-empty-mornings", "Rector of Empty Mornings", palette.ivory],
  ["red-orrery", "The Red Orrery", palette.crimson],
  ["choir-under-floor", "Choir Under the Floor", palette.violet],
  ["prism-ate-night", "Prism That Ate Night", "#8fa8ff"],
];

const icons = {
  hp: [palette.crimson, '<path d="M32 52 C15 39 10 29 15 19 C20 9 31 14 32 23 C33 14 44 9 49 19 C54 29 49 39 32 52Z" fill="#f0eadf"/>'],
  shield: [palette.ice, '<path d="M32 10 L50 18 V32 C50 44 42 51 32 56 C22 51 14 44 14 32 V18Z" fill="#f0eadf"/>'],
  energy: [palette.gold, '<path d="M35 6 L16 36 H30 L25 58 L49 25 H34Z" fill="#f0eadf"/>'],
  draw: [palette.ice, '<path d="M18 14 H42 L50 22 V50 H18Z" fill="none" stroke="#f0eadf" stroke-width="5"/><path d="M42 14 V24 H52" stroke="#f0eadf" stroke-width="5" fill="none"/>'],
  discard: [palette.silver, '<path d="M18 18 H46 M24 18 V48 H40 V18 M26 12 H38" stroke="#f0eadf" stroke-width="5" fill="none" stroke-linecap="round"/>'],
  bleed: [palette.crimson, '<path d="M32 8 C44 24 50 34 50 43 C50 52 42 58 32 58 C22 58 14 52 14 43 C14 34 20 24 32 8Z" fill="#f0eadf"/>'],
  weaken: [palette.violet, '<path d="M18 18 L46 46 M46 18 L18 46" stroke="#f0eadf" stroke-width="6" stroke-linecap="round"/>'],
  vulnerable: [palette.gold, '<path d="M32 8 L56 54 H8Z" fill="none" stroke="#f0eadf" stroke-width="5"/><path d="M32 24 V38 M32 46 V48" stroke="#f0eadf" stroke-width="5" stroke-linecap="round"/>'],
  stun: [palette.ice, '<path d="M18 16 H46 L30 32 H46 L18 54 L30 36 H18Z" fill="#f0eadf"/>'],
  echo: [palette.violet, '<circle cx="26" cy="32" r="12" fill="none" stroke="#f0eadf" stroke-width="5"/><circle cx="39" cy="32" r="12" fill="none" stroke="#f0eadf" stroke-width="5" opacity=".55"/>'],
  summon: [palette.green, '<path d="M32 12 C44 20 48 32 42 46 C36 54 28 54 22 46 C16 32 20 20 32 12Z" fill="none" stroke="#f0eadf" stroke-width="5"/><circle cx="32" cy="34" r="5" fill="#f0eadf"/>'],
  boss: [palette.crimson, '<path d="M14 50 L20 18 L32 34 L44 18 L50 50Z" fill="none" stroke="#f0eadf" stroke-width="5" stroke-linejoin="round"/>'],
  shop: [palette.gold, '<path d="M14 26 H50 L45 54 H19Z M20 26 L26 12 H38 L44 26" fill="none" stroke="#f0eadf" stroke-width="5" stroke-linejoin="round"/>'],
  event: [palette.ice, '<path d="M32 8 L54 32 L32 56 L10 32Z" fill="none" stroke="#f0eadf" stroke-width="5"/><circle cx="32" cy="32" r="6" fill="#f0eadf"/>'],
  elite: [palette.violet, '<path d="M32 8 L40 24 L58 27 L45 40 L48 58 L32 49 L16 58 L19 40 L6 27 L24 24Z" fill="none" stroke="#f0eadf" stroke-width="4" stroke-linejoin="round"/>'],
  rest: [palette.green, '<path d="M18 44 C22 28 34 18 48 18 C44 36 34 48 18 44Z M18 44 C28 44 36 38 44 26" fill="none" stroke="#f0eadf" stroke-width="5" stroke-linecap="round"/>'],
};

const relicIds = [
  "first-bell",
  "ivory-cinder",
  "red-thread",
  "choir-pin",
  "glass-token",
  "salted-bookmark",
  "night-cafeteria-key",
  "ashen-quartz",
  "ledger-chain",
  "red-chalice",
  "echo-metronome",
  "prism-splinter",
  "sealed-umbrella",
  "wax-moon",
  "index-angel",
  "choir-candle",
  "negative-lens",
  "rector-coat-button",
  "starless-inkwell",
  "lacuna-orbit",
];

const generateAssets = () => {
  [
    "logo",
    "backgrounds",
    "factions",
    "characters",
    "enemies",
    "bosses",
    "icons",
    "relics",
    "ui",
    "card-frames",
    "cards",
  ].forEach((dir) => ensure(join(assetRoot, dir)));
  ensure(promptRoot);

  write(
    "public/assets/logo/lacuna-vigil-logo.svg",
    svg(
      900,
      260,
      `
      <rect width="900" height="260" fill="none"/>
      <path d="M70 62 H830 M70 198 H830" stroke="${palette.ivory}" stroke-opacity=".24"/>
      <path d="M450 28 L488 130 L450 232 L412 130Z" fill="${palette.crimson}" opacity=".32"/>
      <text x="450" y="130" text-anchor="middle" font-family="Georgia, serif" font-size="78" fill="${palette.ivory}">THE LACUNA VIGIL</text>
      <text x="450" y="172" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="22" fill="${palette.ice}" opacity=".9">ASTERFALL ACADEMY FIELD ARCHIVE</text>
    `,
    ),
  );

  write("public/assets/backgrounds/bg-title-screen.svg", panel(1600, 1000, palette.crimson, "Asterfall Academy", "World edge campus"));
  write("public/assets/backgrounds/bg-archive-hall.svg", panel(1600, 1000, palette.ivory, "Archive Hall", "memory stacks"));
  write("public/assets/backgrounds/bg-route-map.svg", panel(1600, 1000, palette.green, "Vigil Route", "branching domain chart"));
  write("public/assets/backgrounds/bg-battle-theater.svg", panel(1600, 1000, palette.violet, "Observation Theater", "combat field"));
  write("public/assets/backgrounds/bg-observatory.svg", panel(1600, 1000, palette.ice, "Starless Observatory", "boss clear"));
  write("public/assets/backgrounds/bg-dormitory-ruin.svg", panel(1600, 1000, palette.wine, "Dormitory Ruin", "failed record"));

  factionData.forEach(([id, label, accent, motif]) => {
    write(`public/assets/factions/emblem-${id}.svg`, emblem(label, accent, motif));
  });

  Object.entries(icons).forEach(([name, [accent, body]]) => {
    write(`public/assets/icons/${name}.svg`, iconSvg(accent, body));
  });

  [
    ["attack", palette.crimson],
    ["skill", palette.ice],
    ["defense", palette.green],
    ["power", palette.violet],
  ].forEach(([type, accent]) => write(`public/assets/card-frames/${type}.svg`, frameSvg(type, accent)));

  [
    ["panel-frame", palette.ivory],
    ["button-primary", palette.crimson],
    ["tab-active", palette.ice],
    ["panel-texture", palette.silver],
    ["rarity-common", palette.silver],
    ["rarity-uncommon", palette.green],
    ["rarity-rare", palette.ice],
    ["rarity-mythic", palette.gold],
  ].forEach(([name, accent]) => write(`public/assets/ui/${name}.svg`, uiFrame(name, accent)));

  characters.forEach(([id, name, accent], index) => {
    write(`public/assets/characters/char-${id}.svg`, portrait(name, accent, index));
  });

  normalEnemies.forEach(([id, name], index) => {
    const accent = [palette.crimson, palette.ice, palette.violet, palette.gold][index % 4];
    write(`public/assets/enemies/enemy-${id}.svg`, portrait(name, accent, index, "enemy"));
  });

  eliteEnemies.forEach(([id, name], index) => {
    const accent = [palette.crimson, palette.ivory, palette.violet, "#8fa8ff"][index % 4];
    write(`public/assets/enemies/elite-${id}.svg`, portrait(name, accent, index + 6, "enemy"));
  });

  bosses.forEach(([id, name, accent], index) => {
    write(`public/assets/bosses/boss-${id}.svg`, portrait(name, accent, index + 11, "boss"));
  });

  relicIds.forEach((id, index) => {
    const accent = [palette.gold, palette.ivory, palette.crimson, palette.violet, palette.ice, palette.green][index % 6];
    write(`public/assets/relics/${id}.svg`, relicSvg(id.replaceAll("-", " "), accent));
  });

  const dataText = readFileSync(join(root, "src", "data", "gameData.ts"), "utf8");
  const cardIds = [...dataText.matchAll(/c\("([^"]+)"/g)].map((match) => match[1]);
  cardIds.forEach((id, index) => write(`public/assets/cards/${id}.svg`, cardArt(id, index)));

  writeAssetReadme();
};

const promptLine = (file, title, category, details) =>
  JSON.stringify({
    target_file: file,
    title,
    category,
    prompt: `${title}. Original dark fantasy anime-inspired ${category} for The Lacuna Vigil, a secret academy at the edge of cosmic memory collapse. Premium gothic mood, melancholic elegance, no existing IP, no copied UI or characters. ${details}`,
  });

const generatePrompts = () => {
  write(
    "prompts/README.md",
    `# Future Illustration Replacement Prompts

These prompts are for replacing the SVG placeholders with original production illustrations.

Keep target filenames stable so the React prototype can use upgraded assets without code changes.

Style guardrails:

- Original dark fantasy academy and cosmic horror tone.
- Do not copy existing games, characters, UI layouts, logos, factions, or lore.
- Use deep black, wine red, ivory, silver, faint icy blue, violet, and controlled green accents.
- Character and enemy art should be readable at card/portrait size.
- Backgrounds should leave room for UI contrast.
`,
  );

  write(
    "prompts/characters.jsonl",
    characters
      .map(([id, name], index) =>
        promptLine(
          `public/assets/characters/char-${id}.svg`,
          name,
          "student character portrait",
          `Three-quarter portrait, academy uniform with faction-specific details, expressive but restrained pose, transparent-safe central composition. Character slot ${index + 1}.`,
        ),
      )
      .join("\n") + "\n",
  );

  write(
    "prompts/enemies.jsonl",
    [...normalEnemies.map((entry) => ["enemy", ...entry]), ...eliteEnemies.map((entry) => ["elite", ...entry])]
      .map(([tier, id, name], index) =>
        promptLine(
          `public/assets/enemies/${tier}-${id}.svg`,
          name,
          `${tier} enemy portrait`,
          `Surreal corrupted academy entity, readable silhouette, unsettling memory-loss motif, combat portrait crop. Enemy slot ${index + 1}.`,
        ),
      )
      .join("\n") + "\n",
  );

  write(
    "prompts/bosses.jsonl",
    bosses
      .map(([id, name], index) =>
        promptLine(
          `public/assets/bosses/boss-${id}.svg`,
          name,
          "boss illustration",
          `Large imposing cosmic horror academy boss, iconic silhouette, layered symbolism, premium key art crop for browser game combat. Boss slot ${index + 1}.`,
        ),
      )
      .join("\n") + "\n",
  );

  const backgrounds = [
    ["public/assets/backgrounds/bg-title-screen.svg", "Asterfall Academy title screen", "title background", "First-viewport academy exterior at world edge, ominous sky, elegant readable negative space."],
    ["public/assets/backgrounds/bg-archive-hall.svg", "Flooded archive hall", "background", "Interior library corridor, silver reflections, stacked records, controlled darkness."],
    ["public/assets/backgrounds/bg-route-map.svg", "Roguelike vigil route", "background", "Stylized academy map table with threads, wax seals, and star charts, space for node overlay."],
    ["public/assets/backgrounds/bg-battle-theater.svg", "Observation theater battle field", "background", "Ruined lecture theater converted into ritual combat space, dramatic depth, UI-safe center."],
    ["public/assets/backgrounds/bg-observatory.svg", "Starless observatory", "background", "Rooftop observatory under missing constellations, victorious but melancholic mood."],
    ["public/assets/backgrounds/bg-dormitory-ruin.svg", "Dormitory ruin", "background", "Abandoned academy dormitory with erased nameplates, defeat mood, restrained horror."],
  ];
  write(
    "prompts/backgrounds.jsonl",
    backgrounds.map(([file, title, category, details]) => promptLine(file, title, category, details)).join("\n") + "\n",
  );

  write(
    "prompts/factions-and-ui.md",
    `# Faction Emblems and UI Replacement Prompts

## Faction Emblems

- \`public/assets/factions/emblem-vermilion.svg\`: Vermilion Covenant emblem, original red wax duelist insignia, thorned oath geometry, premium academy crest.
- \`public/assets/factions/emblem-ivory.svg\`: Ivory Ledger emblem, original archival shield and page geometry, silver ivory academic crest.
- \`public/assets/factions/emblem-hollow.svg\`: Hollow Canticle emblem, original empty choir and resonance symbol, violet pale music crest.
- \`public/assets/factions/emblem-umbral.svg\`: Umbral Prism emblem, original cracked glass theorem symbol, icy blue night crest.

## UI Frame Set

Replace \`public/assets/ui/*.svg\` and \`public/assets/card-frames/*.svg\` with original dark premium browser-game UI frames. Maintain high contrast, clean silhouettes, and readable transparent-safe edges. Do not imitate any existing game UI layout or ornament language.
`,
  );
};

generateAssets();
generatePrompts();
console.log("Generated The Lacuna Vigil placeholder assets and prompts.");
