import {
  bosses,
  cardById,
  cards,
  characterById,
  enemies,
  elites,
  type CardDefinition,
  type Effect,
  type EnemyDefinition,
  type EnemyIntent,
  type FactionId,
  type NodeType,
  relicById,
  relics,
} from "../data/gameData";

export type StatusKey = "bleed" | "weaken" | "vulnerable" | "stun";

export interface CardInstance {
  instanceId: string;
  cardId: string;
  retained?: boolean;
}

export interface PartyMemberState {
  id: string;
  hp: number;
  maxHp: number;
  shield: number;
  statuses: Record<StatusKey, number>;
}

export interface EnemyState {
  instanceId: string;
  definitionId: string;
  hp: number;
  maxHp: number;
  shield: number;
  statuses: Record<StatusKey, number>;
  intentIndex: number;
  ritual: number;
}

export interface PlayerBattleStatus {
  echo: number;
  summons: number;
  distortion: number;
  retain: number;
  cardsPlayed: number;
  previousFaction?: FactionId;
  defensePlayedThisTurn: number;
  discardUsedThisTurn: boolean;
  selfDamageDrawUsed: boolean;
}

export interface BattleState {
  id: string;
  tier: "normal" | "elite" | "boss";
  turn: number;
  phase: "player" | "victory" | "defeat";
  energy: number;
  maxEnergy: number;
  drawPile: CardInstance[];
  hand: CardInstance[];
  discardPile: CardInstance[];
  exhaustedPile: CardInstance[];
  party: PartyMemberState[];
  enemies: EnemyState[];
  status: PlayerBattleStatus;
  relicIds: string[];
  log: string[];
  flags: {
    firstBleedApplied: boolean;
    firstSummonApplied: boolean;
    distortionDiscountsUsed: number;
    lethalGraceUsed: boolean;
  };
}

export interface MapNode {
  id: string;
  row: number;
  col: number;
  type: NodeType;
  connections: string[];
  completed: boolean;
  available: boolean;
}

export interface RunProfile {
  unlockedCodex: string[];
  wins: number;
  losses: number;
  highestDepth: number;
}

export interface RewardBundle {
  cardChoices: CardDefinition[];
  relicChoice?: string;
  fragments: number;
}

export const defaultProfile: RunProfile = {
  unlockedCodex: ["asterfall", "lacuna", "witness"],
  wins: 0,
  losses: 0,
  highestDepth: 0,
};

export const createRng = (seed = Date.now()) => {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};

export const shuffle = <T,>(items: T[], rng = Math.random): T[] => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

const emptyStatuses = (): Record<StatusKey, number> => ({
  bleed: 0,
  weaken: 0,
  vulnerable: 0,
  stun: 0,
});

const cloneBattle = (battle: BattleState): BattleState => ({
  ...battle,
  drawPile: battle.drawPile.map((card) => ({ ...card })),
  hand: battle.hand.map((card) => ({ ...card })),
  discardPile: battle.discardPile.map((card) => ({ ...card })),
  exhaustedPile: battle.exhaustedPile.map((card) => ({ ...card })),
  party: battle.party.map((member) => ({
    ...member,
    statuses: { ...member.statuses },
  })),
  enemies: battle.enemies.map((enemy) => ({
    ...enemy,
    statuses: { ...enemy.statuses },
  })),
  status: { ...battle.status },
  flags: { ...battle.flags },
  log: [...battle.log],
});

export const makeInstances = (deck: string[], prefix = "deck"): CardInstance[] =>
  deck.map((cardId, index) => ({ cardId, instanceId: `${prefix}-${index}-${cardId}` }));

export const makeParty = (characterIds: string[]): PartyMemberState[] =>
  characterIds.map((id) => {
    const character = characterById[id];
    return {
      id,
      hp: character.maxHp,
      maxHp: character.maxHp,
      shield: 0,
      statuses: emptyStatuses(),
    };
  });

const aliveParty = (battle: BattleState) => battle.party.filter((member) => member.hp > 0);
const aliveEnemies = (battle: BattleState) => battle.enemies.filter((enemy) => enemy.hp > 0);
const hasRelic = (battle: BattleState, id: string) => battle.relicIds.includes(id);
const hasCharacter = (battle: BattleState, id: string) => battle.party.some((member) => member.id === id);
const partyHealthRatio = (battle: BattleState) => {
  const current = battle.party.reduce((sum, member) => sum + Math.max(0, member.hp), 0);
  const max = battle.party.reduce((sum, member) => sum + member.maxHp, 0);
  return max > 0 ? current / max : 0;
};

export const getEnemyDefinition = (enemy: EnemyState): EnemyDefinition => {
  const definition = [...enemies, ...elites, ...bosses].find((entry) => entry.id === enemy.definitionId);
  if (!definition) throw new Error(`Missing enemy definition: ${enemy.definitionId}`);
  return definition;
};

export const getEnemyIntent = (enemy: EnemyState): EnemyIntent => {
  const definition = getEnemyDefinition(enemy);
  return definition.intents[enemy.intentIndex % definition.intents.length];
};

const appendLog = (battle: BattleState, line: string) => {
  battle.log = [line, ...battle.log].slice(0, 8);
};

const drawCards = (battle: BattleState, amount: number, rng = Math.random) => {
  for (let index = 0; index < amount; index += 1) {
    if (battle.drawPile.length === 0) {
      if (battle.discardPile.length === 0) return;
      battle.drawPile = shuffle(battle.discardPile, rng);
      battle.discardPile = [];
      appendLog(battle, "The discard pile is rethreaded into the draw stack.");
    }
    const next = battle.drawPile.shift();
    if (next) battle.hand.push({ ...next, retained: false });
  }
};

const addShield = (battle: BattleState, amount: number) => {
  const shield = Math.max(0, amount);
  battle.party.forEach((member) => {
    if (member.hp > 0) member.shield += shield;
  });
};

const healLowest = (battle: BattleState, amount: number) => {
  const target = [...aliveParty(battle)].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  if (!target) return;
  const before = target.hp;
  target.hp = Math.min(target.maxHp, target.hp + amount);
  appendLog(battle, `${characterById[target.id].name} recovers ${target.hp - before} HP.`);
};

const damagePartyMember = (battle: BattleState, member: PartyMemberState, amount: number, direct = false) => {
  if (member.hp <= 0) return;
  const vulnerability = member.statuses.vulnerable > 0 && !direct ? 1.35 : 1;
  let incoming = Math.max(0, Math.round(amount * vulnerability));
  if (!direct && member.shield > 0) {
    const blocked = Math.min(member.shield, incoming);
    member.shield -= blocked;
    incoming -= blocked;
  }
  if (incoming > 0) {
    member.hp -= incoming;
    if (member.hp <= 0 && hasRelic(battle, "lacuna-orbit") && !battle.flags.lethalGraceUsed) {
      member.hp = 1;
      battle.flags.lethalGraceUsed = true;
      appendLog(battle, "Lacuna Orbit refuses one erasure.");
    }
  }
};

const damageEnemy = (battle: BattleState, enemy: EnemyState, rawAmount: number, sourceCard?: CardDefinition) => {
  if (enemy.hp <= 0) return 0;
  let amount = rawAmount;
  const partyWeak = battle.party.some((member) => member.hp > 0 && member.statuses.weaken > 0);
  if (partyWeak) amount *= 0.75;
  if (enemy.statuses.vulnerable > 0) amount *= 1.35;
  if (sourceCard?.type === "attack" && hasCharacter(battle, "caldra-morrow") && partyHealthRatio(battle) < 0.5) amount += 1;
  if (sourceCard?.faction === "umbral" && hasCharacter(battle, "sil-lumen") && battle.enemies.some((foe) => foe.statuses.vulnerable > 0)) amount += 1;
  if (enemy.statuses.vulnerable > 0 && hasRelic(battle, "ashen-quartz")) amount += 2;
  const finalAmount = Math.max(0, Math.round(amount));
  let remaining = finalAmount;
  if (enemy.shield > 0) {
    const blocked = Math.min(enemy.shield, remaining);
    enemy.shield -= blocked;
    remaining -= blocked;
  }
  if (remaining > 0) enemy.hp = Math.max(0, enemy.hp - remaining);
  return finalAmount;
};

const applyEnemyStatus = (battle: BattleState, enemy: EnemyState, status: StatusKey, amount: number) => {
  if (enemy.hp <= 0) return;
  let adjusted = amount;
  if (status === "bleed") {
    if (!battle.flags.firstBleedApplied) {
      if (hasRelic(battle, "red-thread")) adjusted += 2;
      if (hasCharacter(battle, "serin-vow")) adjusted += 2;
      battle.flags.firstBleedApplied = true;
    }
  }
  enemy.statuses[status] += adjusted;
};

const applyPartyStatus = (members: PartyMemberState[], status: StatusKey, amount: number) => {
  members.forEach((member) => {
    if (member.hp > 0) member.statuses[status] += amount;
  });
};

const firstLivingEnemy = (battle: BattleState, preferredId?: string) => {
  const preferred = battle.enemies.find((enemy) => enemy.instanceId === preferredId && enemy.hp > 0);
  return preferred ?? aliveEnemies(battle)[0];
};

const enemyTargetsForEffect = (battle: BattleState, effect: Effect, targetEnemyId?: string) => {
  if ("target" in effect && effect.target === "allEnemies") return aliveEnemies(battle);
  const target = firstLivingEnemy(battle, targetEnemyId);
  return target ? [target] : [];
};

const discardCards = (battle: BattleState, amount: number, rng = Math.random) => {
  const discardable = battle.hand.filter((card) => !card.retained);
  const shuffled = shuffle(discardable, rng).slice(0, amount);
  shuffled.forEach((card) => {
    battle.hand = battle.hand.filter((item) => item.instanceId !== card.instanceId);
    battle.discardPile.push({ ...card, retained: false });
  });
  if (shuffled.length > 0) {
    appendLog(battle, `${shuffled.length} card${shuffled.length === 1 ? "" : "s"} discarded.`);
    if (hasRelic(battle, "prism-splinter") && !battle.status.discardUsedThisTurn) {
      addShield(battle, 1);
      const target = firstLivingEnemy(battle);
      if (target) damageEnemy(battle, target, 1);
    }
    if (hasCharacter(battle, "nara-vey") && !battle.status.discardUsedThisTurn) drawCards(battle, 1, rng);
    battle.status.discardUsedThisTurn = true;
  }
};

const resolveEffect = (
  battle: BattleState,
  card: CardDefinition,
  effect: Effect,
  targetEnemyId: string | undefined,
  rng: () => number,
) => {
  switch (effect.kind) {
    case "damage":
      enemyTargetsForEffect(battle, effect, targetEnemyId).forEach((enemy) => damageEnemy(battle, enemy, effect.amount, card));
      break;
    case "shield": {
      let amount = effect.amount;
      if (card.type === "defense" && hasRelic(battle, "ledger-chain") && battle.status.defensePlayedThisTurn === 0) amount += 3;
      addShield(battle, amount);
      break;
    }
    case "bleed":
      enemyTargetsForEffect(battle, effect, targetEnemyId).forEach((enemy) => applyEnemyStatus(battle, enemy, "bleed", effect.amount));
      break;
    case "weaken":
      enemyTargetsForEffect(battle, effect, targetEnemyId).forEach((enemy) => applyEnemyStatus(battle, enemy, "weaken", effect.amount));
      break;
    case "vulnerable":
      enemyTargetsForEffect(battle, effect, targetEnemyId).forEach((enemy) => applyEnemyStatus(battle, enemy, "vulnerable", effect.amount));
      break;
    case "stun": {
      const target = firstLivingEnemy(battle, targetEnemyId);
      if (target) applyEnemyStatus(battle, target, "stun", effect.amount);
      break;
    }
    case "draw":
      drawCards(battle, effect.amount, rng);
      break;
    case "discard":
      discardCards(battle, effect.amount, rng);
      break;
    case "gainEnergy":
      battle.energy += effect.amount;
      break;
    case "heal":
      healLowest(battle, effect.amount);
      break;
    case "echo":
      battle.status.echo += effect.amount;
      if (hasCharacter(battle, "ysra-bell") && battle.status.echo === effect.amount) drawCards(battle, 1, rng);
      break;
    case "summon": {
      let amount = effect.amount;
      if (!battle.flags.firstSummonApplied && hasRelic(battle, "choir-pin")) amount += 1;
      battle.status.summons += amount;
      battle.flags.firstSummonApplied = true;
      break;
    }
    case "selfDamage": {
      const target = [...aliveParty(battle)].sort((a, b) => b.hp - a.hp)[0];
      if (target) {
        damagePartyMember(battle, target, effect.amount, true);
        if (hasRelic(battle, "red-chalice") && !battle.status.selfDamageDrawUsed) {
          drawCards(battle, 1, rng);
          battle.status.selfDamageDrawUsed = true;
        }
        if (hasCharacter(battle, "irix-thorne")) addShield(battle, 4);
      }
      break;
    }
    case "retain":
      battle.status.retain += effect.amount;
      break;
    case "distortion":
      battle.status.distortion += effect.amount;
      break;
    case "cleanse":
      for (let count = 0; count < effect.amount; count += 1) {
        const member = aliveParty(battle).find((candidate) => candidate.statuses.bleed || candidate.statuses.weaken || candidate.statuses.vulnerable || candidate.statuses.stun);
        if (member) {
          const status = (["stun", "bleed", "weaken", "vulnerable"] as StatusKey[]).find((key) => member.statuses[key] > 0);
          if (status) member.statuses[status] = Math.max(0, member.statuses[status] - 1);
        }
      }
      break;
    case "comebackDamage": {
      const amount = partyHealthRatio(battle) < 0.5 ? effect.amount + effect.bonus : effect.amount;
      const target = firstLivingEnemy(battle, targetEnemyId);
      if (target) damageEnemy(battle, target, amount, card);
      break;
    }
    case "comebackShield":
      addShield(battle, partyHealthRatio(battle) < 0.5 ? effect.amount + effect.bonus : effect.amount);
      break;
    case "comboDamage": {
      const amount = battle.status.previousFaction === card.faction && card.faction !== "neutral" ? effect.amount + effect.bonus : effect.amount;
      const target = firstLivingEnemy(battle, targetEnemyId);
      if (target && amount > 0) damageEnemy(battle, target, amount, card);
      break;
    }
    case "comboShield":
      if (battle.status.previousFaction === card.faction && card.faction !== "neutral") addShield(battle, effect.amount + effect.bonus);
      else if (effect.amount > 0) addShield(battle, effect.amount);
      break;
    case "bleedBurst":
      aliveEnemies(battle)
        .filter((enemy) => enemy.statuses.bleed > 0)
        .forEach((enemy) => damageEnemy(battle, enemy, effect.amount, card));
      break;
    case "drawPerBleedingEnemy": {
      const target = firstLivingEnemy(battle, targetEnemyId);
      if (target?.statuses.bleed) drawCards(battle, effect.amount, rng);
      break;
    }
    default:
      break;
  }
};

const resolveEcho = (battle: BattleState, card: CardDefinition, echoBefore: number, targetEnemyId: string | undefined) => {
  if (echoBefore <= 0) return;
  const repeatable = card.effects.find((effect) => effect.kind === "damage" || effect.kind === "shield" || effect.kind === "comboDamage" || effect.kind === "comboShield");
  if (!repeatable) return;
  battle.status.echo = Math.max(0, battle.status.echo - 1);
  const amount = Math.max(1, Math.ceil(("amount" in repeatable ? repeatable.amount : 0) / 2));
  if (repeatable.kind === "shield" || repeatable.kind === "comboShield") {
    addShield(battle, amount);
    appendLog(battle, `Echo repeats ${card.name} as ${amount} shield.`);
    return;
  }
  enemyTargetsForEffect(battle, repeatable, targetEnemyId).forEach((enemy) => damageEnemy(battle, enemy, amount, card));
  appendLog(battle, `Echo repeats ${card.name} for ${amount} damage.`);
};

const checkBattleEnd = (battle: BattleState) => {
  if (aliveEnemies(battle).length === 0) {
    battle.phase = "victory";
    appendLog(battle, "The domain quiets. Memory fragments remain.");
  }
  if (aliveParty(battle).length === 0) {
    battle.phase = "defeat";
    appendLog(battle, "The party's names slip under the dark.");
  }
};

export const effectiveCost = (battle: BattleState, cardInstance: CardInstance) => {
  const card = cardById[cardInstance.cardId];
  let cost = card.cost;
  if (cardInstance.retained && battle.party.some((member) => member.id === "orielle-scriptor")) cost = Math.max(0, cost - 1);
  if (battle.status.distortion > 0) cost = Math.max(0, cost - 1);
  return cost;
};

export const createBattle = (
  deck: string[],
  party: PartyMemberState[],
  relicIds: string[],
  enemyDefinitions: EnemyDefinition[],
  tier: BattleState["tier"],
  battleNumber: number,
  rng = Math.random,
): BattleState => {
  const maxEnergy = 3 + (relicIds.includes("rector-coat-button") ? 1 : 0);
  const battle: BattleState = {
    id: `battle-${battleNumber}-${Math.floor(rng() * 100000)}`,
    tier,
    turn: 1,
    phase: "player",
    energy: maxEnergy,
    maxEnergy,
    drawPile: shuffle(makeInstances(deck, `b${battleNumber}`), rng),
    hand: [],
    discardPile: [],
    exhaustedPile: [],
    party: party.map((member) => ({ ...member, shield: 0, statuses: { ...member.statuses } })),
    enemies: enemyDefinitions.map((definition, index) => ({
      instanceId: `${definition.id}-${index}`,
      definitionId: definition.id,
      hp: definition.maxHp,
      maxHp: definition.maxHp,
      shield: 0,
      statuses: emptyStatuses(),
      intentIndex: Math.floor(rng() * definition.intents.length),
      ritual: 0,
    })),
    status: {
      echo: 0,
      summons: 0,
      distortion: relicIds.includes("glass-token") ? 1 : 0,
      retain: 0,
      cardsPlayed: 0,
      defensePlayedThisTurn: 0,
      discardUsedThisTurn: false,
      selfDamageDrawUsed: false,
    },
    relicIds,
    log: [],
    flags: {
      firstBleedApplied: false,
      firstSummonApplied: false,
      distortionDiscountsUsed: 0,
      lethalGraceUsed: false,
    },
  };

  if (relicIds.includes("first-bell")) battle.energy += 1;
  if (relicIds.includes("ivory-cinder") || battle.party.some((member) => member.id === "len-vale")) addShield(battle, relicIds.includes("ivory-cinder") ? 5 : 6);
  if ((tier === "elite" || tier === "boss") && (relicIds.includes("sealed-umbrella") || battle.party.some((member) => member.id === "eto-kade"))) {
    if (relicIds.includes("sealed-umbrella")) addShield(battle, 8);
    if (battle.party.some((member) => member.id === "eto-kade")) battle.energy += 1;
  }
  drawCards(battle, relicIds.includes("starless-inkwell") ? 7 : 5, rng);
  appendLog(battle, "The Witness opens the field archive.");
  return battle;
};

export const playCard = (state: BattleState, instanceId: string, targetEnemyId?: string, rng = Math.random): BattleState => {
  const battle = cloneBattle(state);
  if (battle.phase !== "player") return battle;
  const cardInstance = battle.hand.find((card) => card.instanceId === instanceId);
  if (!cardInstance) return battle;
  const card = cardById[cardInstance.cardId];
  const cost = effectiveCost(battle, cardInstance);
  if (cost > battle.energy) {
    appendLog(battle, "Not enough willpower.");
    return battle;
  }
  if (aliveEnemies(battle).length === 0) return battle;

  battle.energy -= cost;
  if (battle.status.distortion > 0 && card.cost > cost) {
    battle.status.distortion -= 1;
    battle.flags.distortionDiscountsUsed += 1;
  }
  battle.hand = battle.hand.filter((cardInHand) => cardInHand.instanceId !== instanceId);
  battle.status.cardsPlayed += 1;
  if (card.type === "defense") battle.status.defensePlayedThisTurn += 1;
  if (hasRelic(battle, "echo-metronome") && battle.status.cardsPlayed % 3 === 0) battle.status.echo += 1;
  if (hasRelic(battle, "index-angel") && card.type === "skill" && !battle.status.discardUsedThisTurn) drawCards(battle, 1, rng);

  const echoBefore = battle.status.echo;
  card.effects.forEach((effect) => resolveEffect(battle, card, effect, targetEnemyId, rng));
  resolveEcho(battle, card, echoBefore, targetEnemyId);

  battle.status.previousFaction = card.faction;
  if (card.type === "power") battle.exhaustedPile.push({ ...cardInstance, retained: false });
  else battle.discardPile.push({ ...cardInstance, retained: false });
  appendLog(battle, `${card.name} resolves.`);
  checkBattleEnd(battle);
  return battle;
};

const tickEnemyBleed = (battle: BattleState) => {
  aliveEnemies(battle).forEach((enemy) => {
    if (enemy.statuses.bleed > 0) {
      const extra = hasRelic(battle, "wax-moon") ? 1 : 0;
      damageEnemy(battle, enemy, enemy.statuses.bleed + extra);
      enemy.statuses.bleed = Math.max(0, enemy.statuses.bleed - 1);
    }
  });
};

const decrementEnemyStatuses = (battle: BattleState) => {
  battle.enemies.forEach((enemy) => {
    enemy.statuses.weaken = Math.max(0, enemy.statuses.weaken - 1);
    enemy.statuses.vulnerable = Math.max(0, enemy.statuses.vulnerable - 1);
  });
};

const startNextPlayerTurn = (battle: BattleState, rng: () => number) => {
  battle.turn += 1;
  battle.party.forEach((member) => {
    member.shield = 0;
    if (member.statuses.bleed > 0 && member.hp > 0) {
      damagePartyMember(battle, member, member.statuses.bleed, true);
      member.statuses.bleed = Math.max(0, member.statuses.bleed - 1);
    }
    member.statuses.weaken = Math.max(0, member.statuses.weaken - 1);
    member.statuses.vulnerable = Math.max(0, member.statuses.vulnerable - 1);
    member.statuses.stun = Math.max(0, member.statuses.stun - 1);
  });
  const stunned = battle.party.some((member) => member.hp > 0 && member.statuses.stun > 0);
  battle.energy = Math.max(1, battle.maxEnergy - (stunned ? 1 : 0));
  battle.status.cardsPlayed = 0;
  battle.status.previousFaction = undefined;
  battle.status.defensePlayedThisTurn = 0;
  battle.status.discardUsedThisTurn = false;
  battle.status.selfDamageDrawUsed = false;
  battle.status.retain = 0;
  battle.flags.distortionDiscountsUsed = 0;
  drawCards(battle, 5, rng);
};

const resolveEnemyAction = (battle: BattleState, enemy: EnemyState, rng: () => number) => {
  if (enemy.hp <= 0) return;
  if (enemy.statuses.stun > 0) {
    enemy.statuses.stun -= 1;
    enemy.intentIndex += 1;
    appendLog(battle, `${getEnemyDefinition(enemy).name} is stunned.`);
    return;
  }
  const intent = getEnemyIntent(enemy);
  if (intent.type === "defend") {
    enemy.shield += intent.power;
    appendLog(battle, `${getEnemyDefinition(enemy).name} raises ${intent.power} shield.`);
  }
  if (intent.type === "ritual") {
    enemy.ritual += intent.power;
    appendLog(battle, `${getEnemyDefinition(enemy).name} prepares a darker lesson.`);
  }
  if (intent.type === "status" && intent.status && intent.statusAmount) {
    const targets = intent.target === "all" ? aliveParty(battle) : [aliveParty(battle)[Math.floor(rng() * aliveParty(battle).length)]].filter(Boolean);
    applyPartyStatus(targets, intent.status, intent.statusAmount);
    appendLog(battle, `${getEnemyDefinition(enemy).name} applies ${intent.status}.`);
  }
  if (intent.type === "attack") {
    const enemyWeak = enemy.statuses.weaken > 0 ? 0.75 : 1;
    const damage = Math.round((intent.power + enemy.ritual) * enemyWeak);
    enemy.ritual = 0;
    const targets = intent.target === "all" ? aliveParty(battle) : [aliveParty(battle)[Math.floor(rng() * aliveParty(battle).length)]].filter(Boolean);
    targets.forEach((member) => {
      damagePartyMember(battle, member, damage);
      if (intent.status && intent.statusAmount && member.hp > 0) member.statuses[intent.status] += intent.statusAmount;
    });
    appendLog(battle, `${getEnemyDefinition(enemy).name} attacks for ${damage}.`);
  }
  enemy.intentIndex += 1;
};

export const endTurn = (state: BattleState, rng = Math.random): BattleState => {
  const battle = cloneBattle(state);
  if (battle.phase !== "player") return battle;
  if (battle.status.summons > 0) {
    const summonDamage = battle.status.summons * (3 + (hasCharacter(battle, "corven-lilt") ? 1 : 0) + (hasRelic(battle, "choir-candle") ? 1 : 0));
    const target = firstLivingEnemy(battle);
    if (target) {
      damageEnemy(battle, target, summonDamage);
      appendLog(battle, `Attendants strike for ${summonDamage}.`);
    }
  }
  const retainCount = battle.status.retain;
  const retained = [...battle.hand]
    .sort((a, b) => cardById[b.cardId].cost - cardById[a.cardId].cost)
    .slice(0, retainCount)
    .map((card) => card.instanceId);
  battle.hand.forEach((card) => {
    if (retained.includes(card.instanceId)) return;
    battle.discardPile.push({ ...card, retained: false });
  });
  battle.hand = battle.hand
    .filter((card) => retained.includes(card.instanceId))
    .map((card) => ({ ...card, retained: true }));

  tickEnemyBleed(battle);
  checkBattleEnd(battle);
  if (battle.phase !== "player") return battle;

  aliveEnemies(battle).forEach((enemy) => resolveEnemyAction(battle, enemy, rng));
  decrementEnemyStatuses(battle);
  checkBattleEnd(battle);
  if (battle.phase !== "player") return battle;
  startNextPlayerTurn(battle, rng);
  checkBattleEnd(battle);
  return battle;
};

export const generateMap = (rng = Math.random): MapNode[] => {
  const rows: NodeType[][] = [
    ["battle", "battle", "event"],
    ["battle", "event", "shop"],
    ["elite", "battle", "rest"],
    ["battle", "shop", "event"],
    ["elite", "battle", "rest"],
    ["battle", "event", "elite"],
    ["rest", "shop", "battle"],
    ["boss"],
  ];
  const nodes: MapNode[] = rows.flatMap((types, row) =>
    types.map((type, col) => ({
      id: `n-${row}-${col}`,
      row,
      col,
      type,
      connections: [],
      completed: false,
      available: row === 0,
    })),
  );
  rows.forEach((types, row) => {
    if (row === rows.length - 1) return;
    const next = rows[row + 1];
    types.forEach((_, col) => {
      const node = nodes.find((entry) => entry.id === `n-${row}-${col}`)!;
      if (next.length === 1) {
        node.connections = [`n-${row + 1}-0`];
        return;
      }
      const candidates = [col - 1, col, col + 1].filter((nextCol) => nextCol >= 0 && nextCol < next.length);
      node.connections = shuffle(candidates, rng)
        .slice(0, 2)
        .map((nextCol) => `n-${row + 1}-${nextCol}`);
    });
  });
  return nodes;
};

export const completeMapNode = (map: MapNode[], nodeId: string) => {
  const next = map.map((node) => ({ ...node, available: false, completed: node.completed || node.id === nodeId }));
  const completed = next.find((node) => node.id === nodeId);
  completed?.connections.forEach((connection) => {
    const connected = next.find((node) => node.id === connection);
    if (connected) connected.available = true;
  });
  return next;
};

export const encounterForNode = (type: NodeType, depth: number, rng = Math.random): { enemies: EnemyDefinition[]; tier: BattleState["tier"] } => {
  if (type === "boss") return { enemies: [bosses[depth % bosses.length]], tier: "boss" };
  if (type === "elite") return { enemies: [shuffle(elites, rng)[0]], tier: "elite" };
  const pool = shuffle(enemies, rng);
  const count = depth > 3 ? 2 + Math.floor(rng() * 2) : 1 + Math.floor(rng() * 2);
  return { enemies: pool.slice(0, count), tier: "normal" };
};

export const createRewards = (faction: FactionId, ownedRelics: string[], depth: number, rng = Math.random): RewardBundle => {
  const factionCards = cards.filter((card) => card.faction === faction || card.faction === "neutral");
  const hybridCards = cards.filter((card) => card.faction !== faction && card.faction !== "neutral");
  const weighted = [...factionCards, ...factionCards, ...shuffle(hybridCards, rng).slice(0, 12)];
  const cardChoices = shuffle(weighted, rng)
    .filter((card, index, array) => array.findIndex((other) => other.id === card.id) === index)
    .slice(0, 3);
  const availableRelics = relics.filter((relic) => !ownedRelics.includes(relic.id));
  const relicChance = depth % 2 === 0 || depth > 5 ? 0.75 : 0.35;
  const relicChoice = availableRelics.length && rng() < relicChance ? shuffle(availableRelics, rng)[0].id : undefined;
  return {
    cardChoices,
    relicChoice,
    fragments: 15 + depth * 3 + Math.floor(rng() * 9),
  };
};

export const restParty = (party: PartyMemberState[], relicIds: string[]) => {
  const bonus = relicIds.includes("night-cafeteria-key") ? 10 : 0;
  return party.map((member) => ({
    ...member,
    hp: Math.min(member.maxHp, member.hp + 20 + bonus),
    shield: 0,
    statuses: emptyStatuses(),
  }));
};

export const postBattleParty = (battle: BattleState) => {
  const healed = hasRelic(battle, "salted-bookmark")
    ? (() => {
        const copy = battle.party.map((member) => ({ ...member, shield: 0, statuses: emptyStatuses() }));
        const target = [...copy].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (target) target.hp = Math.min(target.maxHp, target.hp + 5);
        return copy;
      })()
    : battle.party.map((member) => ({ ...member, shield: 0, statuses: emptyStatuses() }));
  return healed;
};

export const relicName = (id: string) => relicById[id]?.name ?? id;
