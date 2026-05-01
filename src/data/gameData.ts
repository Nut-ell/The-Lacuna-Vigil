export type FactionId = "vermilion" | "ivory" | "hollow" | "umbral" | "neutral";
export type CardType = "attack" | "skill" | "defense" | "power";
export type Rarity = "common" | "uncommon" | "rare" | "mythic";
export type EnemyTier = "normal" | "elite" | "boss";
export type NodeType = "battle" | "event" | "elite" | "shop" | "rest" | "boss";

export type Effect =
  | { kind: "damage"; amount: number; target?: "enemy" | "allEnemies" }
  | { kind: "shield"; amount: number }
  | { kind: "bleed"; amount: number; target?: "enemy" | "allEnemies" }
  | { kind: "weaken"; amount: number; target?: "enemy" | "allEnemies" }
  | { kind: "vulnerable"; amount: number; target?: "enemy" | "allEnemies" }
  | { kind: "stun"; amount: number }
  | { kind: "draw"; amount: number }
  | { kind: "discard"; amount: number }
  | { kind: "gainEnergy"; amount: number }
  | { kind: "heal"; amount: number }
  | { kind: "echo"; amount: number }
  | { kind: "summon"; amount: number }
  | { kind: "selfDamage"; amount: number }
  | { kind: "retain"; amount: number }
  | { kind: "distortion"; amount: number }
  | { kind: "cleanse"; amount: number }
  | { kind: "comebackDamage"; amount: number; bonus: number }
  | { kind: "comebackShield"; amount: number; bonus: number }
  | { kind: "comboDamage"; amount: number; bonus: number }
  | { kind: "comboShield"; amount: number; bonus: number }
  | { kind: "bleedBurst"; amount: number }
  | { kind: "drawPerBleedingEnemy"; amount: number };

export interface Faction {
  id: FactionId;
  name: string;
  shortName: string;
  theme: string;
  mechanic: string;
  color: string;
  accent: string;
  emblem: string;
  lore: string;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  faction: FactionId;
  role: string;
  maxHp: number;
  portrait: string;
  passive: string;
  lore: string;
}

export interface CardDefinition {
  id: string;
  name: string;
  faction: FactionId;
  type: CardType;
  cost: number;
  rarity: Rarity;
  tags: string[];
  text: string;
  flavor: string;
  art: string;
  frame: string;
  effects: Effect[];
}

export interface EnemyIntent {
  id: string;
  name: string;
  type: "attack" | "defend" | "status" | "ritual";
  power: number;
  status?: "bleed" | "weaken" | "vulnerable" | "stun";
  statusAmount?: number;
  target?: "single" | "all";
  text: string;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  tier: EnemyTier;
  domain: string;
  maxHp: number;
  portrait: string;
  traits: string[];
  lore: string;
  intents: EnemyIntent[];
}

export interface RelicDefinition {
  id: string;
  name: string;
  rarity: Rarity;
  faction?: FactionId;
  icon: string;
  text: string;
  lore: string;
}

export interface StarterLoadout {
  id: FactionId;
  name: string;
  summary: string;
  party: string[];
  deck: string[];
  relics: string[];
}

const upgradedCardArt = new Set([
  "vc-open-vein",
  "il-margin-guard",
  "hc-hum-in-the-bone",
  "up-sudden-refraction",
]);
const cardArt = (id: string) => `/assets/cards/${id}.${upgradedCardArt.has(id) ? "png" : "svg"}`;
const frame = (type: CardType) => `/assets/card-frames/${type}.svg`;

export const factions: Faction[] = [
  {
    id: "vermilion",
    name: "Vermilion Covenant",
    shortName: "Covenant",
    theme: "Aggression, sacrifice, bleed",
    mechanic: "Converts life pressure into decisive damage and bleeding marks.",
    color: "#b7364f",
    accent: "#ffb0a8",
    emblem: "/assets/factions/emblem-vermilion.svg",
    lore:
      "Duelists who swear over warm wax and colder stars. They believe a remembered wound is proof the self still exists.",
  },
  {
    id: "ivory",
    name: "Ivory Ledger",
    shortName: "Ledger",
    theme: "Shielding, retention, control",
    mechanic: "Builds defenses, holds key cards, and slows hostile intent.",
    color: "#d6d0bd",
    accent: "#8ed8ff",
    emblem: "/assets/factions/emblem-ivory.svg",
    lore:
      "Custodians of impossible records. Their ledgers list debts owed by names, shadows, and versions of people that no longer wake.",
  },
  {
    id: "hollow",
    name: "Hollow Canticle",
    shortName: "Canticle",
    theme: "Echo, resonance, summons",
    mechanic: "Repeats card effects and calls pale attendants that strike at turn end.",
    color: "#9a87c9",
    accent: "#d8fff5",
    emblem: "/assets/factions/emblem-hollow.svg",
    lore:
      "A quiet music department with no surviving instruments. Its students hear the missing chorus inside their ribs.",
  },
  {
    id: "umbral",
    name: "Umbral Prism",
    shortName: "Prism",
    theme: "Draw, discard, distortion",
    mechanic: "Cycles rapidly, bends energy costs, and turns uncertainty into tempo.",
    color: "#6078d6",
    accent: "#e4f0ff",
    emblem: "/assets/factions/emblem-umbral.svg",
    lore:
      "Mirror mathematicians who map identity as light through cracked glass. Their equations always include one stranger.",
  },
];

export const characters: Character[] = [
  {
    id: "serin-vow",
    name: "Serin Vow",
    title: "The Red Prefect",
    faction: "vermilion",
    role: "Bleed striker",
    maxHp: 74,
    portrait: "/assets/characters/char-serin-vow.png",
    passive: "First bleeding enemy each battle takes +2 bleed.",
    lore: "Serin remembers every duel she lost, but none of the people who comforted her after.",
  },
  {
    id: "caldra-morrow",
    name: "Caldra Morrow",
    title: "Ash Seminarian",
    faction: "vermilion",
    role: "Comeback bruiser",
    maxHp: 86,
    portrait: "/assets/characters/char-caldra-morrow.png",
    passive: "When party health is below half, attacks deal +1 damage.",
    lore: "Caldra carries a ceremonial brand that glows when the sky forgets a star.",
  },
  {
    id: "irix-thorne",
    name: "Irix Thorne",
    title: "Vow Surgeon",
    faction: "vermilion",
    role: "Risk support",
    maxHp: 68,
    portrait: "/assets/characters/char-irix-thorne.png",
    passive: "Once per battle, self-damage grants 4 shield.",
    lore: "Irix repairs memories by cutting away the parts that learned to scream.",
  },
  {
    id: "len-vale",
    name: "Len Vale",
    title: "Quiet Registrar",
    faction: "ivory",
    role: "Shield anchor",
    maxHp: 82,
    portrait: "/assets/characters/char-len-vale.png",
    passive: "Start each battle with 6 party shield.",
    lore: "Len's handwriting is unchanged in registers dated centuries before his birth.",
  },
  {
    id: "orielle-scriptor",
    name: "Orielle Scriptor",
    title: "Margin Saint",
    faction: "ivory",
    role: "Control keeper",
    maxHp: 70,
    portrait: "/assets/characters/char-orielle-scriptor.png",
    passive: "The first retained card each turn costs 1 less.",
    lore: "Orielle annotates disasters in silver ink and refuses to explain why some notes reply.",
  },
  {
    id: "mael-voss",
    name: "Mael Voss",
    title: "Bellwarden",
    faction: "ivory",
    role: "Stun defender",
    maxHp: 78,
    portrait: "/assets/characters/char-mael-voss.png",
    passive: "Every third defense card grants 1 echo.",
    lore: "Mael hears bells from classrooms that were sealed before the academy had walls.",
  },
  {
    id: "ysra-bell",
    name: "Ysra Bell",
    title: "Choirless Soloist",
    faction: "hollow",
    role: "Echo caster",
    maxHp: 66,
    portrait: "/assets/characters/char-ysra-bell.png",
    passive: "First echo each battle also draws 1 card.",
    lore: "Ysra sings in a voice everyone recognizes and nobody can place.",
  },
  {
    id: "corven-lilt",
    name: "Corven Lilt",
    title: "Grave Conductor",
    faction: "hollow",
    role: "Summon support",
    maxHp: 76,
    portrait: "/assets/characters/char-corven-lilt.png",
    passive: "Summons deal +1 end-turn damage.",
    lore: "Corven directs empty chairs with absolute discipline. Sometimes they bow.",
  },
  {
    id: "ansel-wane",
    name: "Ansel Wane",
    title: "Resonance Page",
    faction: "hollow",
    role: "Hybrid buffer",
    maxHp: 72,
    portrait: "/assets/characters/char-ansel-wane.png",
    passive: "After playing two Hollow cards in a turn, gain 3 shield.",
    lore: "Ansel's shadow lags behind him by one heartbeat and applauds at the wrong times.",
  },
  {
    id: "nara-vey",
    name: "Nara Vey",
    title: "Glass Probabilist",
    faction: "umbral",
    role: "Draw engine",
    maxHp: 69,
    portrait: "/assets/characters/char-nara-vey.png",
    passive: "First discard each turn draws 1 card.",
    lore: "Nara predicts the future by calculating which memories would hurt least to lose.",
  },
  {
    id: "sil-lumen",
    name: "Sil Lumen",
    title: "Night Lens",
    faction: "umbral",
    role: "Distortion striker",
    maxHp: 73,
    portrait: "/assets/characters/char-sil-lumen.png",
    passive: "Distortion cards deal +1 damage while any enemy is vulnerable.",
    lore: "Sil sees names as halos and keeps looking away from their own.",
  },
  {
    id: "eto-kade",
    name: "Eto Kade",
    title: "Untrue Treasurer",
    faction: "umbral",
    role: "Tempo support",
    maxHp: 71,
    portrait: "/assets/characters/char-eto-kade.png",
    passive: "Start elite and boss fights with 1 extra energy.",
    lore: "Eto keeps coins minted by countries erased from the maps, all warm to the touch.",
  },
];

const c = (
  id: string,
  name: string,
  faction: FactionId,
  type: CardType,
  cost: number,
  rarity: Rarity,
  tags: string[],
  text: string,
  flavor: string,
  effects: Effect[],
): CardDefinition => ({
  id,
  name,
  faction,
  type,
  cost,
  rarity,
  tags,
  text,
  flavor,
  art: cardArt(id),
  frame: frame(type),
  effects,
});

export const cards: CardDefinition[] = [
  c("vc-red-quill", "Red Quill", "vermilion", "attack", 1, "common", ["strike"], "Deal 7 damage.", "A signature written where a wound should close.", [{ kind: "damage", amount: 7 }]),
  c("vc-open-vein", "Open Vein", "vermilion", "attack", 1, "common", ["bleed"], "Deal 5 damage. Apply 3 bleed.", "The Covenant calls this grammar.", [{ kind: "damage", amount: 5 }, { kind: "bleed", amount: 3 }]),
  c("vc-bright-brand", "Bright Brand", "vermilion", "attack", 1, "common", ["bleed"], "Deal 4 damage to all enemies. Apply 2 bleed to all enemies.", "A mark hot enough to remember for you.", [{ kind: "damage", amount: 4, target: "allEnemies" }, { kind: "bleed", amount: 2, target: "allEnemies" }]),
  c("vc-wax-seal", "Wax Seal", "vermilion", "defense", 1, "common", ["guard"], "Gain 8 shield. Take 2 self-damage.", "Promises become armor only after they hurt.", [{ kind: "shield", amount: 8 }, { kind: "selfDamage", amount: 2 }]),
  c("vc-debt-of-red", "Debt of Red", "vermilion", "skill", 0, "common", ["tempo"], "Take 3 self-damage. Gain 1 energy. Draw 1.", "Paid before the invoice arrives.", [{ kind: "selfDamage", amount: 3 }, { kind: "gainEnergy", amount: 1 }, { kind: "draw", amount: 1 }]),
  c("vc-coagulate", "Coagulate", "vermilion", "defense", 1, "common", ["comeback"], "Gain 6 shield, or 12 if party health is below half.", "Even panic can harden.", [{ kind: "comebackShield", amount: 6, bonus: 6 }]),
  c("vc-thorn-salute", "Thorn Salute", "vermilion", "attack", 2, "uncommon", ["bleed"], "Deal 10 damage. Apply 5 bleed.", "A courtesy reserved for things that refuse to die.", [{ kind: "damage", amount: 10 }, { kind: "bleed", amount: 5 }]),
  c("vc-crimson-lesson", "Crimson Lesson", "vermilion", "skill", 1, "uncommon", ["combo"], "Apply 4 bleed. If the previous card matched this faction, deal 8 damage.", "Some lectures leave no notes.", [{ kind: "bleed", amount: 4 }, { kind: "comboDamage", amount: 0, bonus: 8 }]),
  c("vc-last-pulse", "Last Pulse", "vermilion", "attack", 2, "uncommon", ["comeback"], "Deal 12 damage, plus 10 if party health is below half.", "The heart saves its loudest answer.", [{ kind: "comebackDamage", amount: 12, bonus: 10 }]),
  c("vc-scar-crown", "Scar Crown", "vermilion", "power", 1, "uncommon", ["bleed"], "Apply 2 bleed to all enemies. Gain 1 echo.", "The crown remembers every head it refused.", [{ kind: "bleed", amount: 2, target: "allEnemies" }, { kind: "echo", amount: 1 }]),
  c("vc-hematic-arc", "Hematic Arc", "vermilion", "attack", 2, "uncommon", ["aoe"], "Deal 8 damage to all enemies. Take 3 self-damage.", "A red curve across the lecture hall.", [{ kind: "damage", amount: 8, target: "allEnemies" }, { kind: "selfDamage", amount: 3 }]),
  c("vc-ardent-tourniquet", "Ardent Tourniquet", "vermilion", "defense", 2, "uncommon", ["guard"], "Gain 14 shield. Cleanse 1 negative status from the party.", "Pain is postponed, not forgiven.", [{ kind: "shield", amount: 14 }, { kind: "cleanse", amount: 1 }]),
  c("vc-votive-edge", "Votive Edge", "vermilion", "attack", 0, "uncommon", ["tempo"], "Deal 4 damage. If the enemy is bleeding, draw 1.", "Small knives do honest work.", [{ kind: "damage", amount: 4 }, { kind: "drawPerBleedingEnemy", amount: 1 }]),
  c("vc-exsanguine-theorem", "Exsanguine Theorem", "vermilion", "skill", 2, "rare", ["bleed"], "Bleeding enemies take 9 damage. Apply 2 bleed to all enemies.", "A proof written backward from the stain.", [{ kind: "bleedBurst", amount: 9 }, { kind: "bleed", amount: 2, target: "allEnemies" }]),
  c("vc-rite-of-spines", "Rite of Spines", "vermilion", "attack", 3, "rare", ["burst"], "Deal 24 damage. Take 5 self-damage.", "The oldest oath has teeth.", [{ kind: "damage", amount: 24 }, { kind: "selfDamage", amount: 5 }]),
  c("vc-blood-moon-rollcall", "Blood Moon Rollcall", "vermilion", "skill", 2, "rare", ["comeback"], "Gain 2 energy if party health is below half. Apply 6 bleed.", "Attendance is taken by pulse.", [{ kind: "comebackShield", amount: 0, bonus: 0 }, { kind: "gainEnergy", amount: 1 }, { kind: "bleed", amount: 6 }]),
  c("vc-splinter-vow", "Splinter Vow", "vermilion", "defense", 0, "rare", ["guard"], "Gain 4 shield. Apply 2 vulnerable.", "One promise breaks into many useful shards.", [{ kind: "shield", amount: 4 }, { kind: "vulnerable", amount: 2 }]),
  c("vc-red-syllabus", "Red Syllabus", "vermilion", "power", 2, "rare", ["engine"], "Gain 1 echo. Draw 2.", "The final exam is always tonight.", [{ kind: "echo", amount: 1 }, { kind: "draw", amount: 2 }]),
  c("vc-oathbreaker-star", "Oathbreaker Star", "vermilion", "attack", 3, "mythic", ["bleed", "finisher"], "Deal 18 damage. Apply 9 bleed. Bleeding enemies take 6 damage.", "A star that remembers only betrayals.", [{ kind: "damage", amount: 18 }, { kind: "bleed", amount: 9 }, { kind: "bleedBurst", amount: 6 }]),
  c("vc-no-tomorrow", "No Tomorrow", "vermilion", "skill", 1, "mythic", ["tempo"], "Take 6 self-damage. Gain 2 energy. Draw 2.", "Useful words in a collapsing calendar.", [{ kind: "selfDamage", amount: 6 }, { kind: "gainEnergy", amount: 2 }, { kind: "draw", amount: 2 }]),

  c("il-margin-guard", "Margin Guard", "ivory", "defense", 1, "common", ["shield"], "Gain 9 shield.", "A line in the margin can hold a universe out.", [{ kind: "shield", amount: 9 }]),
  c("il-quiet-rebuke", "Quiet Rebuke", "ivory", "attack", 1, "common", ["control"], "Deal 6 damage. Apply 1 weak.", "Softly spoken, thoroughly recorded.", [{ kind: "damage", amount: 6 }, { kind: "weaken", amount: 1 }]),
  c("il-index-chain", "Index Chain", "ivory", "skill", 1, "common", ["control"], "Apply 2 vulnerable. Draw 1.", "Everything dangerous has an entry number.", [{ kind: "vulnerable", amount: 2 }, { kind: "draw", amount: 1 }]),
  c("il-bookplate", "Bookplate", "ivory", "defense", 0, "common", ["retain"], "Gain 4 shield. Retain 1 card.", "A nameplate for a name you may not keep.", [{ kind: "shield", amount: 4 }, { kind: "retain", amount: 1 }]),
  c("il-catalogue-stab", "Catalogue Stab", "ivory", "attack", 1, "common", ["strike"], "Deal 7 damage. If the previous card matched this faction, gain 4 shield.", "Filed under necessary discourtesy.", [{ kind: "damage", amount: 7 }, { kind: "comboShield", amount: 0, bonus: 4 }]),
  c("il-silver-latch", "Silver Latch", "ivory", "defense", 1, "common", ["shield"], "Gain 7 shield. Apply 1 weak to all enemies.", "Closed doors also teach.", [{ kind: "shield", amount: 7 }, { kind: "weaken", amount: 1, target: "allEnemies" }]),
  c("il-censor-mark", "Censor Mark", "ivory", "skill", 1, "uncommon", ["control"], "Apply 2 weak and 2 vulnerable.", "A black bar over the part that bites.", [{ kind: "weaken", amount: 2 }, { kind: "vulnerable", amount: 2 }]),
  c("il-retention-clasp", "Retention Clasp", "ivory", "skill", 1, "uncommon", ["retain"], "Draw 2. Retain 1 card.", "Some thoughts are kept under lock and ribbon.", [{ kind: "draw", amount: 2 }, { kind: "retain", amount: 1 }]),
  c("il-archival-bastion", "Archival Bastion", "ivory", "defense", 2, "uncommon", ["shield"], "Gain 18 shield.", "A shelf dense enough to stop prophecy.", [{ kind: "shield", amount: 18 }]),
  c("il-errata-bell", "Errata Bell", "ivory", "skill", 2, "uncommon", ["stun"], "Apply 1 stun. Gain 6 shield.", "Correction rings before consequence.", [{ kind: "stun", amount: 1 }, { kind: "shield", amount: 6 }]),
  c("il-white-ink", "White Ink", "ivory", "skill", 0, "uncommon", ["cleanse"], "Cleanse 1 negative status. Draw 1.", "Only the missing words are truly honest.", [{ kind: "cleanse", amount: 1 }, { kind: "draw", amount: 1 }]),
  c("il-cross-reference", "Cross Reference", "ivory", "attack", 2, "uncommon", ["combo"], "Deal 11 damage. If the previous card matched this faction, draw 2.", "Every answer points to another locked drawer.", [{ kind: "damage", amount: 11 }, { kind: "draw", amount: 1 }]),
  c("il-stillness-edict", "Stillness Edict", "ivory", "skill", 2, "rare", ["control"], "Apply 2 weak to all enemies. Apply 1 stun.", "The room obeys before the students do.", [{ kind: "weaken", amount: 2, target: "allEnemies" }, { kind: "stun", amount: 1 }]),
  c("il-ivory-vault", "Ivory Vault", "ivory", "power", 2, "rare", ["shield"], "Gain 14 shield. Retain 2 cards.", "The best vaults store decisions.", [{ kind: "shield", amount: 14 }, { kind: "retain", amount: 2 }]),
  c("il-unread-footnote", "Unread Footnote", "ivory", "attack", 2, "rare", ["control"], "Deal 8 damage to all enemies. Apply 2 vulnerable to all enemies.", "A disaster hidden below the line.", [{ kind: "damage", amount: 8, target: "allEnemies" }, { kind: "vulnerable", amount: 2, target: "allEnemies" }]),
  c("il-borrowed-name", "Borrowed Name", "ivory", "defense", 1, "rare", ["comeback"], "Gain 8 shield, plus 8 if party health is below half.", "Wear it carefully. It belonged to someone brave.", [{ kind: "comebackShield", amount: 8, bonus: 8 }]),
  c("il-rector-seal", "Rector Seal", "ivory", "skill", 3, "rare", ["stun"], "Apply 2 stun. Gain 10 shield.", "The rector is absent. The seal is not.", [{ kind: "stun", amount: 2 }, { kind: "shield", amount: 10 }]),
  c("il-ledger-of-dawn", "Ledger of Dawn", "ivory", "power", 2, "rare", ["engine"], "Gain 1 echo. Draw 2. Retain 1 card.", "Morning is a debt the night keeps failing to pay.", [{ kind: "echo", amount: 1 }, { kind: "draw", amount: 2 }, { kind: "retain", amount: 1 }]),
  c("il-palindrome-lock", "Palindrome Lock", "ivory", "defense", 3, "mythic", ["shield"], "Gain 28 shield. Apply 1 weak to all enemies.", "It closes the same way it opens: never.", [{ kind: "shield", amount: 28 }, { kind: "weaken", amount: 1, target: "allEnemies" }]),
  c("il-final-redaction", "Final Redaction", "ivory", "skill", 2, "mythic", ["control"], "Apply 3 vulnerable and 3 weak. Draw 2.", "A merciful absence shaped like law.", [{ kind: "vulnerable", amount: 3 }, { kind: "weaken", amount: 3 }, { kind: "draw", amount: 2 }]),

  c("hc-tuning-fork", "Tuning Fork", "hollow", "attack", 1, "common", ["echo"], "Deal 6 damage. Gain 1 echo.", "Strike once. Hear twice.", [{ kind: "damage", amount: 6 }, { kind: "echo", amount: 1 }]),
  c("hc-empty-seat", "Empty Seat", "hollow", "skill", 1, "common", ["summon"], "Summon 1 attendant. Gain 5 shield.", "The chair scrapes back by itself.", [{ kind: "summon", amount: 1 }, { kind: "shield", amount: 5 }]),
  c("hc-pale-refrain", "Pale Refrain", "hollow", "attack", 1, "common", ["resonance"], "Deal 5 damage. If the previous card matched this faction, deal 5 more.", "A melody folding into itself.", [{ kind: "comboDamage", amount: 5, bonus: 5 }]),
  c("hc-choir-screen", "Choir Screen", "hollow", "defense", 1, "common", ["shield"], "Gain 7 shield. Gain 1 echo.", "It hides singers who may never have arrived.", [{ kind: "shield", amount: 7 }, { kind: "echo", amount: 1 }]),
  c("hc-bell-mote", "Bell Mote", "hollow", "attack", 0, "common", ["tempo"], "Deal 3 damage. Draw 1.", "A little note with a long shadow.", [{ kind: "damage", amount: 3 }, { kind: "draw", amount: 1 }]),
  c("hc-hum-in-the-bone", "Hum in the Bone", "hollow", "skill", 1, "common", ["echo"], "Gain 2 echo.", "The body remembers music the mind rejected.", [{ kind: "echo", amount: 2 }]),
  c("hc-waning-duet", "Waning Duet", "hollow", "attack", 2, "uncommon", ["echo"], "Deal 11 damage. Gain 1 echo.", "One voice sings the wound, another closes it.", [{ kind: "damage", amount: 11 }, { kind: "echo", amount: 1 }]),
  c("hc-resonant-vestment", "Resonant Vestment", "hollow", "defense", 2, "uncommon", ["shield"], "Gain 12 shield. Summon 1 attendant.", "Cloth that rustles like applause.", [{ kind: "shield", amount: 12 }, { kind: "summon", amount: 1 }]),
  c("hc-choir-of-one", "Choir of One", "hollow", "skill", 2, "uncommon", ["summon"], "Summon 2 attendants. Draw 1.", "Loneliness, properly tuned, becomes an ensemble.", [{ kind: "summon", amount: 2 }, { kind: "draw", amount: 1 }]),
  c("hc-hollow-cadence", "Hollow Cadence", "hollow", "attack", 2, "uncommon", ["aoe"], "Deal 7 damage to all enemies. Gain 1 echo.", "Footsteps in a hallway that has ended.", [{ kind: "damage", amount: 7, target: "allEnemies" }, { kind: "echo", amount: 1 }]),
  c("hc-echo-suture", "Echo Suture", "hollow", "skill", 1, "uncommon", ["heal"], "Heal 5. Gain 1 echo.", "A second sound can stitch the first mistake.", [{ kind: "heal", amount: 5 }, { kind: "echo", amount: 1 }]),
  c("hc-mute-applause", "Mute Applause", "hollow", "skill", 0, "uncommon", ["summon"], "Summon 1 attendant. Apply 1 weak.", "Hands clap without touching.", [{ kind: "summon", amount: 1 }, { kind: "weaken", amount: 1 }]),
  c("hc-grave-aria", "Grave Aria", "hollow", "attack", 2, "rare", ["resonance"], "Deal 13 damage. If you have summons, apply 3 vulnerable.", "The academy saves its prettiest songs for endings.", [{ kind: "damage", amount: 13 }, { kind: "vulnerable", amount: 3 }]),
  c("hc-black-box-opera", "Black Box Opera", "hollow", "power", 2, "rare", ["echo"], "Gain 3 echo. Draw 1.", "No audience enters. Every seat is taken.", [{ kind: "echo", amount: 3 }, { kind: "draw", amount: 1 }]),
  c("hc-memorial-chorus", "Memorial Chorus", "hollow", "skill", 3, "rare", ["summon"], "Summon 3 attendants. Gain 12 shield.", "Names recited until they become weather.", [{ kind: "summon", amount: 3 }, { kind: "shield", amount: 12 }]),
  c("hc-interval-of-teeth", "Interval of Teeth", "hollow", "attack", 1, "rare", ["control"], "Deal 8 damage. Apply 1 stun if the previous card matched this faction.", "Silence, with bite marks.", [{ kind: "damage", amount: 8 }, { kind: "comboDamage", amount: 0, bonus: 0 }, { kind: "stun", amount: 1 }]),
  c("hc-breath-after", "Breath After", "hollow", "defense", 1, "rare", ["comeback"], "Gain 6 shield, plus 10 if party health is below half.", "The gasp proves you have not vanished yet.", [{ kind: "comebackShield", amount: 6, bonus: 10 }]),
  c("hc-choirmaster-key", "Choirmaster Key", "hollow", "skill", 2, "rare", ["tempo"], "Gain 1 energy. Gain 1 echo. Summon 1 attendant.", "A key for doors that open into sound.", [{ kind: "gainEnergy", amount: 1 }, { kind: "echo", amount: 1 }, { kind: "summon", amount: 1 }]),
  c("hc-saint-of-static", "Saint of Static", "hollow", "attack", 3, "mythic", ["finisher"], "Deal 16 damage to all enemies. Gain 2 echo.", "A saint canonized by broken radios.", [{ kind: "damage", amount: 16, target: "allEnemies" }, { kind: "echo", amount: 2 }]),
  c("hc-the-unheard-room", "The Unheard Room", "hollow", "power", 2, "mythic", ["summon"], "Summon 2 attendants. Retain 1 card. Draw 2.", "No sound escapes because none wants to leave.", [{ kind: "summon", amount: 2 }, { kind: "retain", amount: 1 }, { kind: "draw", amount: 2 }]),

  c("up-glass-needle", "Glass Needle", "umbral", "attack", 1, "common", ["strike"], "Deal 6 damage. Draw 1, then discard 1.", "It pierces only the reflection.", [{ kind: "damage", amount: 6 }, { kind: "draw", amount: 1 }, { kind: "discard", amount: 1 }]),
  c("up-darkroom-sprint", "Darkroom Sprint", "umbral", "skill", 0, "common", ["tempo"], "Draw 2. Discard 1.", "Run before the image develops.", [{ kind: "draw", amount: 2 }, { kind: "discard", amount: 1 }]),
  c("up-prism-guard", "Prism Guard", "umbral", "defense", 1, "common", ["shield"], "Gain 6 shield. Gain 1 distortion.", "The shield bends away from the place you are.", [{ kind: "shield", amount: 6 }, { kind: "distortion", amount: 1 }]),
  c("up-false-angle", "False Angle", "umbral", "attack", 1, "common", ["distortion"], "Deal 5 damage. Apply 2 vulnerable.", "The wound arrives from the wrong geometry.", [{ kind: "damage", amount: 5 }, { kind: "vulnerable", amount: 2 }]),
  c("up-lens-flare", "Lens Flare", "umbral", "skill", 1, "common", ["draw"], "Draw 3. Discard 2.", "A bright lie across the evidence.", [{ kind: "draw", amount: 3 }, { kind: "discard", amount: 2 }]),
  c("up-shattered-step", "Shattered Step", "umbral", "attack", 0, "common", ["tempo"], "Deal 3 damage. Gain 1 distortion.", "Each reflection takes one pace for you.", [{ kind: "damage", amount: 3 }, { kind: "distortion", amount: 1 }]),
  c("up-blue-afterimage", "Blue Afterimage", "umbral", "defense", 1, "uncommon", ["draw"], "Gain 8 shield. Draw 1.", "Defense by being elsewhere.", [{ kind: "shield", amount: 8 }, { kind: "draw", amount: 1 }]),
  c("up-negative-space", "Negative Space", "umbral", "skill", 1, "uncommon", ["control"], "Apply 2 weak. Gain 1 distortion.", "What is missing has excellent leverage.", [{ kind: "weaken", amount: 2 }, { kind: "distortion", amount: 1 }]),
  c("up-mirror-gambit", "Mirror Gambit", "umbral", "attack", 2, "uncommon", ["combo"], "Deal 10 damage. If the previous card matched this faction, draw 2.", "Risk looks braver backward.", [{ kind: "damage", amount: 10 }, { kind: "draw", amount: 1 }]),
  c("up-sudden-refraction", "Sudden Refraction", "umbral", "skill", 2, "uncommon", ["distortion"], "Gain 2 distortion. Gain 1 energy.", "The angle changes. So does the price.", [{ kind: "distortion", amount: 2 }, { kind: "gainEnergy", amount: 1 }]),
  c("up-noise-cascade", "Noise Cascade", "umbral", "attack", 2, "uncommon", ["aoe"], "Deal 6 damage to all enemies. Draw 1.", "A storm of almost-answers.", [{ kind: "damage", amount: 6, target: "allEnemies" }, { kind: "draw", amount: 1 }]),
  c("up-silver-jump-cut", "Silver Jump Cut", "umbral", "skill", 1, "uncommon", ["tempo"], "Discard 1. Gain 2 energy. Draw 1.", "Skip the part where fear becomes expensive.", [{ kind: "discard", amount: 1 }, { kind: "gainEnergy", amount: 2 }, { kind: "draw", amount: 1 }]),
  c("up-astral-misdirect", "Astral Misdirect", "umbral", "defense", 2, "rare", ["control"], "Gain 12 shield. Apply 2 weak to all enemies.", "The stars point somewhere else.", [{ kind: "shield", amount: 12 }, { kind: "weaken", amount: 2, target: "allEnemies" }]),
  c("up-fracture-proof", "Fracture Proof", "umbral", "attack", 2, "rare", ["distortion"], "Deal 14 damage. Gain 2 distortion.", "It breaks in a way that proves you right.", [{ kind: "damage", amount: 14 }, { kind: "distortion", amount: 2 }]),
  c("up-black-aperture", "Black Aperture", "umbral", "power", 2, "rare", ["draw"], "Draw 4. Discard 2. Gain 1 echo.", "The lens opens onto an absence with teeth.", [{ kind: "draw", amount: 4 }, { kind: "discard", amount: 2 }, { kind: "echo", amount: 1 }]),
  c("up-midnight-ledger", "Midnight Ledger", "umbral", "skill", 0, "rare", ["tempo"], "Gain 1 energy. Draw 1. Gain 1 distortion.", "Numbers behave better in the dark.", [{ kind: "gainEnergy", amount: 1 }, { kind: "draw", amount: 1 }, { kind: "distortion", amount: 1 }]),
  c("up-optic-collapse", "Optic Collapse", "umbral", "attack", 3, "rare", ["finisher"], "Deal 20 damage. Apply 3 vulnerable.", "Sight folds inward and finds the wound.", [{ kind: "damage", amount: 20 }, { kind: "vulnerable", amount: 3 }]),
  c("up-out-of-frame", "Out of Frame", "umbral", "defense", 1, "rare", ["comeback"], "Gain 7 shield, plus 8 if party health is below half. Draw 1.", "Survival by refusing the composition.", [{ kind: "comebackShield", amount: 7, bonus: 8 }, { kind: "draw", amount: 1 }]),
  c("up-zero-parallax", "Zero Parallax", "umbral", "skill", 2, "mythic", ["distortion"], "Gain 3 distortion. Draw 3.", "All angles agree. That is the frightening part.", [{ kind: "distortion", amount: 3 }, { kind: "draw", amount: 3 }]),
  c("up-starless-exposure", "Starless Exposure", "umbral", "attack", 3, "mythic", ["aoe"], "Deal 13 damage to all enemies. Apply 3 vulnerable to all enemies.", "A photograph of the sky after memory.", [{ kind: "damage", amount: 13, target: "allEnemies" }, { kind: "vulnerable", amount: 3, target: "allEnemies" }]),

  c("n-witness-strike", "Witness Strike", "neutral", "attack", 1, "common", ["strike"], "Deal 6 damage.", "You were there. That matters.", [{ kind: "damage", amount: 6 }]),
  c("n-field-bandage", "Field Bandage", "neutral", "skill", 1, "common", ["heal"], "Heal 6.", "Not elegant. Enough.", [{ kind: "heal", amount: 6 }]),
  c("n-steady-breath", "Steady Breath", "neutral", "defense", 0, "common", ["shield"], "Gain 5 shield.", "Count to four. Keep your name.", [{ kind: "shield", amount: 5 }]),
  c("n-pocket-lantern", "Pocket Lantern", "neutral", "skill", 1, "common", ["draw"], "Draw 2.", "A little light with a stubborn wick.", [{ kind: "draw", amount: 2 }]),
  c("n-broken-ruler", "Broken Ruler", "neutral", "attack", 1, "uncommon", ["control"], "Deal 5 damage. Apply 1 weak.", "Its measurements end where the dark begins.", [{ kind: "damage", amount: 5 }, { kind: "weaken", amount: 1 }]),
  c("n-ash-chalk", "Ash Chalk", "neutral", "skill", 0, "uncommon", ["tempo"], "Apply 1 vulnerable. Draw 1.", "Good for circles, equations, and warnings.", [{ kind: "vulnerable", amount: 1 }, { kind: "draw", amount: 1 }]),
  c("n-locked-desk", "Locked Desk", "neutral", "defense", 2, "uncommon", ["shield"], "Gain 16 shield.", "The drawer knows more than the teacher did.", [{ kind: "shield", amount: 16 }]),
  c("n-nameless-prayer", "Nameless Prayer", "neutral", "skill", 1, "uncommon", ["cleanse"], "Cleanse 1 negative status. Gain 5 shield.", "It works better without an addressee.", [{ kind: "cleanse", amount: 1 }, { kind: "shield", amount: 5 }]),
  c("n-falling-star-map", "Falling Star Map", "neutral", "attack", 2, "rare", ["aoe"], "Deal 7 damage to all enemies. Draw 1.", "The constellations are evacuating.", [{ kind: "damage", amount: 7, target: "allEnemies" }, { kind: "draw", amount: 1 }]),
  c("n-black-tea", "Black Tea at Dawn", "neutral", "skill", 1, "rare", ["tempo"], "Gain 1 energy. Heal 3.", "Bitter, hot, and suspiciously alive.", [{ kind: "gainEnergy", amount: 1 }, { kind: "heal", amount: 3 }]),
  c("n-unnamed-room", "Unnamed Room", "neutral", "power", 2, "rare", ["echo"], "Gain 2 echo. Retain 1 card.", "Everyone avoids it. Everyone dreams it.", [{ kind: "echo", amount: 2 }, { kind: "retain", amount: 1 }]),
  c("n-the-last-bell", "The Last Bell", "neutral", "skill", 3, "mythic", ["burst"], "Gain 2 energy. Draw 3. Apply 1 stun.", "When it rings, the archive chooses a witness.", [{ kind: "gainEnergy", amount: 2 }, { kind: "draw", amount: 3 }, { kind: "stun", amount: 1 }]),
];

export const relics: RelicDefinition[] = [
  { id: "first-bell", name: "First Bell Clapper", rarity: "common", icon: "/assets/relics/first-bell.svg", text: "Start battles with +1 energy on turn 1.", lore: "It rings before anyone moves." },
  { id: "ivory-cinder", name: "Ivory Cinder", rarity: "common", faction: "ivory", icon: "/assets/relics/ivory-cinder.svg", text: "Start battles with 5 shield.", lore: "A cool ash that refuses to scatter." },
  { id: "red-thread", name: "Red Thread Spool", rarity: "common", faction: "vermilion", icon: "/assets/relics/red-thread.svg", text: "The first bleed you apply each battle applies +2 bleed.", lore: "It knots around promises." },
  { id: "choir-pin", name: "Choir Pin", rarity: "common", faction: "hollow", icon: "/assets/relics/choir-pin.svg", text: "Your first summon each battle creates one extra attendant.", lore: "A pin shaped like an open mouth." },
  { id: "glass-token", name: "Glass Token", rarity: "common", faction: "umbral", icon: "/assets/relics/glass-token.svg", text: "Start battles with 1 distortion.", lore: "Heads, tails, and a third face watching." },
  { id: "salted-bookmark", name: "Salted Bookmark", rarity: "uncommon", icon: "/assets/relics/salted-bookmark.svg", text: "After each battle, heal the lowest-health character for 5.", lore: "It marks the page where grief pauses." },
  { id: "night-cafeteria-key", name: "Night Cafeteria Key", rarity: "uncommon", icon: "/assets/relics/night-cafeteria-key.svg", text: "Rest nodes heal 10 more health.", lore: "The kitchen lights are always on for someone else." },
  { id: "ashen-quartz", name: "Ashen Quartz", rarity: "uncommon", icon: "/assets/relics/ashen-quartz.svg", text: "Attacks against vulnerable enemies deal +2 damage.", lore: "A stone with a future trapped inside." },
  { id: "ledger-chain", name: "Ledger Chain", rarity: "uncommon", faction: "ivory", icon: "/assets/relics/ledger-chain.svg", text: "The first defense card each turn grants +3 shield.", lore: "Every link is an unpaid apology." },
  { id: "red-chalice", name: "Red Chalice", rarity: "uncommon", faction: "vermilion", icon: "/assets/relics/red-chalice.svg", text: "Self-damage cards draw 1 once per turn.", lore: "It fills when no one admits thirst." },
  { id: "echo-metronome", name: "Echo Metronome", rarity: "uncommon", faction: "hollow", icon: "/assets/relics/echo-metronome.svg", text: "Every third card played grants 1 echo.", lore: "It keeps time for absent hands." },
  { id: "prism-splinter", name: "Prism Splinter", rarity: "uncommon", faction: "umbral", icon: "/assets/relics/prism-splinter.svg", text: "First discard each turn grants 1 shield and 1 damage to a random enemy.", lore: "A tiny shard of better odds." },
  { id: "sealed-umbrella", name: "Sealed Umbrella", rarity: "rare", icon: "/assets/relics/sealed-umbrella.svg", text: "Start elite and boss fights with 8 shield.", lore: "It opens indoors during bad omens." },
  { id: "wax-moon", name: "Wax Moon", rarity: "rare", faction: "vermilion", icon: "/assets/relics/wax-moon.svg", text: "Bleeding enemies lose 1 additional bleed damage each turn.", lore: "A moon soft enough to press a thumbprint into." },
  { id: "index-angel", name: "Index Angel", rarity: "rare", faction: "ivory", icon: "/assets/relics/index-angel.svg", text: "Status cards also draw 1 once per turn.", lore: "It has too many wings and perfect citations." },
  { id: "choir-candle", name: "Choir Candle", rarity: "rare", faction: "hollow", icon: "/assets/relics/choir-candle.svg", text: "Attendants deal +1 damage at end of turn.", lore: "The flame hums along." },
  { id: "negative-lens", name: "Negative Lens", rarity: "rare", faction: "umbral", icon: "/assets/relics/negative-lens.svg", text: "Distortion stacks can reduce a card cost to 0 twice per turn.", lore: "It shows the price before the purchase." },
  { id: "rector-coat-button", name: "Rector Coat Button", rarity: "rare", icon: "/assets/relics/rector-coat-button.svg", text: "Gain +1 max energy.", lore: "Nobody remembers the coat." },
  { id: "starless-inkwell", name: "Starless Inkwell", rarity: "mythic", icon: "/assets/relics/starless-inkwell.svg", text: "At the start of battle, draw 2 extra cards.", lore: "Anything written with it becomes almost true." },
  { id: "lacuna-orbit", name: "Lacuna Orbit", rarity: "mythic", icon: "/assets/relics/lacuna-orbit.svg", text: "Once per battle, surviving a lethal hit heals that character to 1 instead.", lore: "A blank halo around the self." },
];

const intent = (
  id: string,
  name: string,
  type: EnemyIntent["type"],
  power: number,
  text: string,
  extra: Partial<EnemyIntent> = {},
): EnemyIntent => ({ id, name, type, power, text, ...extra });

export const enemies: EnemyDefinition[] = [
  {
    id: "lantern-husk",
    name: "Lantern Husk",
    tier: "normal",
    domain: "Dormitory Ruin",
    maxHp: 34,
    portrait: "/assets/enemies/enemy-lantern-husk.svg",
    traits: ["balanced", "burning memory"],
    lore: "A student-shaped shell carrying a lamp full of forgotten birthdays.",
    intents: [
      intent("tap", "Glass Tap", "attack", 6, "Attack one character.", { target: "single" }),
      intent("glow", "Sickly Glow", "status", 1, "Apply vulnerable.", { status: "vulnerable", statusAmount: 1 }),
    ],
  },
  {
    id: "ink-hound",
    name: "Ink-Hound",
    tier: "normal",
    domain: "Flooded Stacks",
    maxHp: 42,
    portrait: "/assets/enemies/enemy-ink-hound.svg",
    traits: ["bleed", "fast"],
    lore: "It tracks by the scent of signatures.",
    intents: [
      intent("bite", "Black Bite", "attack", 7, "Attack and apply bleed.", { target: "single", status: "bleed", statusAmount: 2 }),
      intent("shake", "Ink Shake", "attack", 4, "Attack all characters.", { target: "all" }),
    ],
  },
  {
    id: "margin-wraith",
    name: "Margin Wraith",
    tier: "normal",
    domain: "Flooded Stacks",
    maxHp: 30,
    portrait: "/assets/enemies/enemy-margin-wraith.svg",
    traits: ["weakener", "evasive"],
    lore: "A note written by a hand that never existed.",
    intents: [
      intent("scratch", "Needle Script", "attack", 5, "Attack one character.", { target: "single" }),
      intent("erase", "Soft Erasure", "status", 1, "Apply weak to all characters.", { target: "all", status: "weaken", statusAmount: 1 }),
    ],
  },
  {
    id: "bell-orphan",
    name: "Bell Orphan",
    tier: "normal",
    domain: "Bell Court",
    maxHp: 38,
    portrait: "/assets/enemies/enemy-bell-orphan.svg",
    traits: ["stun", "shield"],
    lore: "It rings a handbell whenever someone almost remembers its face.",
    intents: [
      intent("chime", "Wrong Chime", "status", 1, "Apply stun.", { status: "stun", statusAmount: 1 }),
      intent("guard", "Bell Shell", "defend", 8, "Gain shield."),
      intent("swing", "Bronze Swing", "attack", 8, "Attack one character.", { target: "single" }),
    ],
  },
  {
    id: "mirror-truant",
    name: "Mirror Truant",
    tier: "normal",
    domain: "Prism Hall",
    maxHp: 36,
    portrait: "/assets/enemies/enemy-mirror-truant.svg",
    traits: ["vulnerable", "tricky"],
    lore: "A reflection skipping class in place of its owner.",
    intents: [
      intent("slice", "Oblique Slice", "attack", 6, "Attack one character.", { target: "single" }),
      intent("angle", "Bad Angle", "status", 2, "Apply vulnerable.", { status: "vulnerable", statusAmount: 2 }),
    ],
  },
  {
    id: "chalk-seraph",
    name: "Chalk Seraph",
    tier: "normal",
    domain: "Observation Theater",
    maxHp: 44,
    portrait: "/assets/enemies/enemy-chalk-seraph.svg",
    traits: ["defensive", "ritual"],
    lore: "Wing diagrams keep appearing after it passes.",
    intents: [
      intent("scribe", "Scribe Wing", "defend", 10, "Gain shield."),
      intent("fall", "White Fall", "attack", 9, "Attack one character.", { target: "single" }),
      intent("lesson", "False Lesson", "status", 1, "Apply weak to all characters.", { target: "all", status: "weaken", statusAmount: 1 }),
    ],
  },
  {
    id: "red-mask",
    name: "Red Mask Initiate",
    tier: "normal",
    domain: "Duel Chapel",
    maxHp: 46,
    portrait: "/assets/enemies/enemy-red-mask.svg",
    traits: ["bleed", "aggressive"],
    lore: "A duelist whose face was promoted without the rest of them.",
    intents: [
      intent("lunge", "Ceremony Lunge", "attack", 9, "Attack and apply bleed.", { target: "single", status: "bleed", statusAmount: 1 }),
      intent("chant", "Oath Chant", "ritual", 3, "Gain power for the next strike."),
    ],
  },
  {
    id: "library-eel",
    name: "Library Eel",
    tier: "normal",
    domain: "Flooded Stacks",
    maxHp: 32,
    portrait: "/assets/enemies/enemy-library-eel.svg",
    traits: ["fast", "all attack"],
    lore: "It swims between shelves, swallowing page numbers.",
    intents: [
      intent("lash", "Wet Lash", "attack", 5, "Attack all characters.", { target: "all" }),
      intent("coil", "Index Coil", "defend", 7, "Gain shield."),
    ],
  },
  {
    id: "static-prefect",
    name: "Static Prefect",
    tier: "normal",
    domain: "Broadcast Tower",
    maxHp: 40,
    portrait: "/assets/enemies/enemy-static-prefect.svg",
    traits: ["control", "ritual"],
    lore: "Its announcements are in every voice you regret forgetting.",
    intents: [
      intent("order", "Dead Air Order", "status", 1, "Apply weak.", { status: "weaken", statusAmount: 1 }),
      intent("crackle", "Crackle Baton", "attack", 8, "Attack one character.", { target: "single" }),
    ],
  },
  {
    id: "wax-centurion",
    name: "Wax Centurion",
    tier: "normal",
    domain: "Duel Chapel",
    maxHp: 54,
    portrait: "/assets/enemies/enemy-wax-centurion.svg",
    traits: ["tank", "bleed"],
    lore: "A practice dummy with too many medals fused into its chest.",
    intents: [
      intent("march", "Candle March", "attack", 10, "Attack one character.", { target: "single" }),
      intent("harden", "Melted Armor", "defend", 12, "Gain shield."),
    ],
  },
  {
    id: "white-room-echo",
    name: "White Room Echo",
    tier: "normal",
    domain: "Dormitory Ruin",
    maxHp: 28,
    portrait: "/assets/enemies/enemy-white-room-echo.svg",
    traits: ["summoned", "fragile"],
    lore: "A version of a room nobody can enter twice.",
    intents: [
      intent("repeat", "Repeat Harm", "attack", 6, "Attack one character.", { target: "single" }),
      intent("hum", "Repeating Hum", "status", 1, "Apply vulnerable.", { status: "vulnerable", statusAmount: 1 }),
    ],
  },
  {
    id: "astral-moth",
    name: "Astral Moth",
    tier: "normal",
    domain: "Observatory Roof",
    maxHp: 35,
    portrait: "/assets/enemies/enemy-astral-moth.svg",
    traits: ["evasive", "status"],
    lore: "It eats star charts from the inside out.",
    intents: [
      intent("dust", "Blue Dust", "status", 1, "Apply weak and vulnerable.", { status: "weaken", statusAmount: 1 }),
      intent("wing", "Wing Knife", "attack", 7, "Attack one character.", { target: "single" }),
    ],
  },
];

export const elites: EnemyDefinition[] = [
  {
    id: "duel-chapel-proctor",
    name: "Duel Chapel Proctor",
    tier: "elite",
    domain: "Duel Chapel",
    maxHp: 92,
    portrait: "/assets/enemies/elite-duel-chapel-proctor.svg",
    traits: ["bleed", "heavy"],
    lore: "It grades courage in red ink.",
    intents: [
      intent("grade", "Grading Cut", "attack", 13, "Attack and apply bleed.", { target: "single", status: "bleed", statusAmount: 3 }),
      intent("detention", "Crimson Detention", "attack", 7, "Attack all characters.", { target: "all" }),
      intent("stance", "Formal Stance", "defend", 16, "Gain shield."),
    ],
  },
  {
    id: "sealed-librarian",
    name: "Sealed Librarian",
    tier: "elite",
    domain: "Flooded Stacks",
    maxHp: 88,
    portrait: "/assets/enemies/elite-sealed-librarian.svg",
    traits: ["control", "shield"],
    lore: "Every chain around it is catalogued and overdue.",
    intents: [
      intent("redact", "Redact Motion", "status", 2, "Apply weak to all characters.", { target: "all", status: "weaken", statusAmount: 2 }),
      intent("slam", "Atlas Slam", "attack", 15, "Attack one character.", { target: "single" }),
      intent("shelve", "Shelving Wall", "defend", 18, "Gain shield."),
    ],
  },
  {
    id: "organ-without-keys",
    name: "Organ Without Keys",
    tier: "elite",
    domain: "Bell Court",
    maxHp: 96,
    portrait: "/assets/enemies/elite-organ-without-keys.svg",
    traits: ["stun", "ritual"],
    lore: "It plays by pressing listeners instead.",
    intents: [
      intent("pedal", "Pedal Thunder", "attack", 10, "Attack all characters.", { target: "all" }),
      intent("rest", "Impossible Rest", "status", 1, "Apply stun.", { status: "stun", statusAmount: 1 }),
      intent("crescendo", "Crescendo", "ritual", 4, "Prepare a stronger attack."),
    ],
  },
  {
    id: "parallax-dean",
    name: "Parallax Dean",
    tier: "elite",
    domain: "Prism Hall",
    maxHp: 84,
    portrait: "/assets/enemies/elite-parallax-dean.svg",
    traits: ["vulnerable", "fast"],
    lore: "Every angle of the dean disagrees about your expulsion.",
    intents: [
      intent("split", "Split Verdict", "attack", 8, "Attack twice.", { target: "single" }),
      intent("tilt", "Tilt World", "status", 2, "Apply vulnerable to all characters.", { target: "all", status: "vulnerable", statusAmount: 2 }),
      intent("mirror", "Tenure Mirror", "defend", 14, "Gain shield."),
    ],
  },
];

export const bosses: EnemyDefinition[] = [
  {
    id: "rector-of-empty-mornings",
    name: "Rector of Empty Mornings",
    tier: "boss",
    domain: "The Unheld Courtyard",
    maxHp: 150,
    portrait: "/assets/bosses/boss-rector-empty-mornings.svg",
    traits: ["memory erosion", "control"],
    lore: "An administrative absence wearing the sunrise as a mask.",
    intents: [
      intent("assembly", "Assembly of None", "attack", 12, "Attack all characters.", { target: "all" }),
      intent("edict", "Forget Attendance", "status", 2, "Apply weak and vulnerable.", { target: "all", status: "weaken", statusAmount: 2 }),
      intent("seal", "Rector Seal", "defend", 22, "Gain shield."),
    ],
  },
  {
    id: "the-red-orrery",
    name: "The Red Orrery",
    tier: "boss",
    domain: "Duel Chapel",
    maxHp: 142,
    portrait: "/assets/bosses/boss-red-orrery.svg",
    traits: ["bleed", "escalating"],
    lore: "A model of the heavens with every planet replaced by an old wound.",
    intents: [
      intent("orbit", "Sanguine Orbit", "attack", 14, "Attack and apply bleed.", { target: "single", status: "bleed", statusAmount: 4 }),
      intent("eclipse", "Red Eclipse", "attack", 10, "Attack all characters.", { target: "all" }),
      intent("align", "Fatal Alignment", "ritual", 5, "Prepare a stronger attack."),
    ],
  },
  {
    id: "choir-under-the-floor",
    name: "Choir Under the Floor",
    tier: "boss",
    domain: "Bell Court",
    maxHp: 136,
    portrait: "/assets/bosses/boss-choir-under-floor.svg",
    traits: ["echo", "stun"],
    lore: "It sings from below every classroom at once.",
    intents: [
      intent("chorus", "Subfloor Chorus", "attack", 9, "Attack all characters.", { target: "all" }),
      intent("fermata", "Fermata Trap", "status", 1, "Apply stun.", { status: "stun", statusAmount: 1 }),
      intent("resound", "Resound", "defend", 18, "Gain shield."),
    ],
  },
  {
    id: "prism-that-ate-night",
    name: "Prism That Ate Night",
    tier: "boss",
    domain: "Observatory Roof",
    maxHp: 148,
    portrait: "/assets/bosses/boss-prism-ate-night.svg",
    traits: ["distortion", "vulnerable"],
    lore: "A crystal theorem proving the sky was always optional.",
    intents: [
      intent("refract", "Fatal Refraction", "attack", 16, "Attack one character.", { target: "single" }),
      intent("darken", "Darken Lens", "status", 2, "Apply vulnerable to all characters.", { target: "all", status: "vulnerable", statusAmount: 2 }),
      intent("focus", "Cold Focus", "defend", 20, "Gain shield."),
    ],
  },
];

export const starterLoadouts: Record<Exclude<FactionId, "neutral">, StarterLoadout> = {
  vermilion: {
    id: "vermilion",
    name: "Red Oath Cell",
    summary: "Fast pressure, bleed setup, and powerful low-health turns.",
    party: ["serin-vow", "caldra-morrow", "irix-thorne"],
    relics: ["first-bell", "red-thread"],
    deck: [
      "vc-red-quill",
      "vc-red-quill",
      "vc-open-vein",
      "vc-open-vein",
      "vc-bright-brand",
      "vc-wax-seal",
      "vc-wax-seal",
      "vc-debt-of-red",
      "vc-coagulate",
      "vc-votive-edge",
      "n-steady-breath",
      "n-pocket-lantern",
    ],
  },
  ivory: {
    id: "ivory",
    name: "Ivory Recovery Desk",
    summary: "Durable shields, enemy control, and retained answers.",
    party: ["len-vale", "orielle-scriptor", "mael-voss"],
    relics: ["first-bell", "ivory-cinder"],
    deck: [
      "il-margin-guard",
      "il-margin-guard",
      "il-quiet-rebuke",
      "il-quiet-rebuke",
      "il-index-chain",
      "il-bookplate",
      "il-silver-latch",
      "il-catalogue-stab",
      "n-witness-strike",
      "n-steady-breath",
      "n-pocket-lantern",
      "n-nameless-prayer",
    ],
  },
  hollow: {
    id: "hollow",
    name: "Canticle Escort",
    summary: "Echo copies, summoned attendants, and stabilizing shields.",
    party: ["ysra-bell", "corven-lilt", "ansel-wane"],
    relics: ["first-bell", "choir-pin"],
    deck: [
      "hc-tuning-fork",
      "hc-tuning-fork",
      "hc-empty-seat",
      "hc-pale-refrain",
      "hc-choir-screen",
      "hc-bell-mote",
      "hc-hum-in-the-bone",
      "hc-mute-applause",
      "n-witness-strike",
      "n-steady-breath",
      "n-pocket-lantern",
      "n-unnamed-room",
    ],
  },
  umbral: {
    id: "umbral",
    name: "Prism Field Unit",
    summary: "Draw speed, discard tempo, and cost-bending distortion.",
    party: ["nara-vey", "sil-lumen", "eto-kade"],
    relics: ["first-bell", "glass-token"],
    deck: [
      "up-glass-needle",
      "up-glass-needle",
      "up-darkroom-sprint",
      "up-prism-guard",
      "up-false-angle",
      "up-lens-flare",
      "up-shattered-step",
      "up-sudden-refraction",
      "n-witness-strike",
      "n-steady-breath",
      "n-pocket-lantern",
      "n-ash-chalk",
    ],
  },
};

export const storyIntro = [
  {
    title: "The Last Campus",
    body:
      "At the rim of a collapsing world stands Asterfall Academy, where bells ring for classes no living timetable contains.",
  },
  {
    title: "The Lacuna",
    body:
      "Names, histories, and laws of nature are vanishing into a blank phenomenon the faculty calls the Lacuna.",
  },
  {
    title: "Your Appointment",
    body:
      "You wake as a newly inducted Witness, assigned to lead three students into corrupted domains and recover memory fragments before reality forgets itself.",
  },
];

export const codexEntries = [
  {
    id: "asterfall",
    title: "Asterfall Academy",
    text:
      "A boarding academy, observatory, archive, and emergency shelter built around a sealed courtyard where dawn no longer lands.",
  },
  {
    id: "lacuna",
    title: "The Lacuna",
    text:
      "A cosmic erosion of identity. Its earliest symptoms are missing names; its terminal phase is a world that cannot prove it happened.",
  },
  {
    id: "witness",
    title: "Witness",
    text:
      "A field archivist empowered to lead recovery cells into unstable domains and certify that a memory is still real.",
  },
];

export const allCombatants = [...enemies, ...elites, ...bosses];
export const cardById = Object.fromEntries(cards.map((card) => [card.id, card])) as Record<string, CardDefinition>;
export const characterById = Object.fromEntries(characters.map((character) => [character.id, character])) as Record<string, Character>;
export const factionById = Object.fromEntries(factions.map((faction) => [faction.id, faction])) as Record<FactionId, Faction>;
export const relicById = Object.fromEntries(relics.map((relic) => [relic.id, relic])) as Record<string, RelicDefinition>;

export type EventEffect =
  | { kind: "gainRelic" }
  | { kind: "gainRareCard" }
  | { kind: "gainUncommonCard" }
  | { kind: "gainFragments"; amount: number }
  | { kind: "healAll"; amount: number }
  | { kind: "damageAll"; amount: number };

export interface EventChoice {
  id: string;
  label: string;
  description: string;
  effects: EventEffect[];
}

export interface EventDefinition {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  choices: EventChoice[];
}

export const events: EventDefinition[] = [
  {
    id: "hallway-with-your-voice",
    eyebrow: "Unstable Recollection",
    title: "The Hallway With Your Voice",
    body: "A corridor repeats a sentence in your voice, but the subject is missing. Three doors open when you stop trying to remember.",
    choices: [
      { id: "name", label: "Archive the fading name", description: "Gain a relic. Each student loses 5 HP.", effects: [{ kind: "gainRelic" }, { kind: "damageAll", amount: 5 }] },
      { id: "page", label: "Read the sealed page", description: "Add a rare card. Each student loses 8 HP.", effects: [{ kind: "gainRareCard" }, { kind: "damageAll", amount: 8 }] },
      { id: "leave", label: "Leave it unanswered", description: "Gain 28 memory fragments.", effects: [{ kind: "gainFragments", amount: 28 }] },
    ],
  },
  {
    id: "professors-empty-chair",
    eyebrow: "Abandoned Lecture",
    title: "The Professor's Empty Chair",
    body: "An office door stands open. The lesson plan is still warm. The schedule has no record of this class, and the grade book lists only one student: you.",
    choices: [
      { id: "follow", label: "Follow the lesson plan", description: "Add an uncommon card. Each student loses 4 HP.", effects: [{ kind: "gainUncommonCard" }, { kind: "damageAll", amount: 4 }] },
      { id: "rest", label: "Rest in the quiet", description: "Heal all students for 12 HP.", effects: [{ kind: "healAll", amount: 12 }] },
      { id: "pocket", label: "Pocket the grade book", description: "Gain 45 memory fragments.", effects: [{ kind: "gainFragments", amount: 45 }] },
    ],
  },
  {
    id: "sealed-bell-tower",
    eyebrow: "Resonant Hazard",
    title: "The Sealed Bell Tower",
    body: "The bell rings without a clapper. Each peal leaves a visible bruise on the air and a name on the wall that wasn't there before.",
    choices: [
      { id: "pull", label: "Pull the rope twice", description: "Gain a relic. Each student loses 12 HP.", effects: [{ kind: "gainRelic" }, { kind: "damageAll", amount: 12 }] },
      { id: "muffle", label: "Muffle it with your coat", description: "Heal all students for 8 HP. Each loses 5 HP first.", effects: [{ kind: "damageAll", amount: 5 }, { kind: "healAll", amount: 8 }] },
      { id: "leave", label: "Leave before the third ring", description: "Gain 22 memory fragments.", effects: [{ kind: "gainFragments", amount: 22 }] },
    ],
  },
  {
    id: "mirror-that-copied-wrong",
    eyebrow: "Reflective Anomaly",
    title: "The Mirror That Copied You Wrong",
    body: "A mirror shows your party, but several steps ahead, walking into a deeper dark. The reflection does not look back. It knows you are watching.",
    choices: [
      { id: "follow", label: "Follow the mirror's path", description: "Add a rare card. Each student loses 10 HP.", effects: [{ kind: "gainRareCard" }, { kind: "damageAll", amount: 10 }] },
      { id: "shatter", label: "Shatter it", description: "Gain 35 memory fragments. Each student loses 6 HP.", effects: [{ kind: "gainFragments", amount: 35 }, { kind: "damageAll", amount: 6 }] },
      { id: "turn", label: "Turn away", description: "Heal all students for 6 HP.", effects: [{ kind: "healAll", amount: 6 }] },
    ],
  },
  {
    id: "night-kitchen",
    eyebrow: "Forgotten Provisions",
    title: "The Night Kitchen",
    body: "The cafeteria is lit and the counter is set. There is no staff, no receipt, and no sound except the hum of something that should not be warm.",
    choices: [
      { id: "share", label: "Eat and share with the party", description: "Heal all students for 20 HP. Each loses 3 HP (unease).", effects: [{ kind: "damageAll", amount: 3 }, { kind: "healAll", amount: 20 }] },
      { id: "cautious", label: "Eat only a little", description: "Heal all students for 10 HP.", effects: [{ kind: "healAll", amount: 10 }] },
      { id: "pocket", label: "Pocket a trophy instead", description: "Gain 30 memory fragments.", effects: [{ kind: "gainFragments", amount: 30 }] },
    ],
  },
  {
    id: "classroom-of-last-words",
    eyebrow: "Linguistic Hazard",
    title: "The Classroom Full of Last Words",
    body: "Every desk has a final sentence scratched into it. One of them is addressed, in careful handwriting, to someone standing in this room.",
    choices: [
      { id: "read", label: "Read the addressed message", description: "Add an uncommon card. Each student loses 6 HP.", effects: [{ kind: "gainUncommonCard" }, { kind: "damageAll", amount: 6 }] },
      { id: "transcribe", label: "Transcribe all of them", description: "Gain 50 memory fragments. Each student loses 4 HP.", effects: [{ kind: "gainFragments", amount: 50 }, { kind: "damageAll", amount: 4 }] },
      { id: "unseen", label: "Leave it unseen", description: "Heal all students for 5 HP.", effects: [{ kind: "healAll", amount: 5 }] },
    ],
  },
  {
    id: "faculty-portrait-watches",
    eyebrow: "Portrait Anomaly",
    title: "The Faculty Portrait That Watches",
    body: "A portrait of an unknown rector has been following your party through three corridors. When you finally stop, it nods.",
    choices: [
      { id: "blessing", label: "Ask its blessing", description: "Gain a relic. Each student loses 7 HP.", effects: [{ kind: "gainRelic" }, { kind: "damageAll", amount: 7 }] },
      { id: "take", label: "Take the portrait off the wall", description: "Add a rare card. Each student loses 10 HP.", effects: [{ kind: "gainRareCard" }, { kind: "damageAll", amount: 10 }] },
      { id: "ignore", label: "Ignore it completely", description: "Gain 20 memory fragments.", effects: [{ kind: "gainFragments", amount: 20 }] },
    ],
  },
  {
    id: "overdue-library-notice",
    eyebrow: "Administrative Specter",
    title: "The Overdue Library Notice",
    body: "A notice has been slid under a door listing seventeen books your party never borrowed, all past due since a year that does not appear in any calendar.",
    choices: [
      { id: "return", label: "Return the books you didn't take", description: "Gain 40 memory fragments. Each student loses 3 HP.", effects: [{ kind: "gainFragments", amount: 40 }, { kind: "damageAll", amount: 3 }] },
      { id: "contest", label: "Contest the notice formally", description: "Heal all students for 15 HP. Each loses 6 HP (effort).", effects: [{ kind: "damageAll", amount: 6 }, { kind: "healAll", amount: 15 }] },
      { id: "feed", label: "Feed it to the Lacuna", description: "Add an uncommon card.", effects: [{ kind: "gainUncommonCard" }] },
    ],
  },
];
