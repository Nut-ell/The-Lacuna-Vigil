import { useEffect, useMemo, useRef, useState } from "react";
import {
  bosses,
  cardById,
  cards,
  characters,
  codexEntries,
  enemies,
  elites,
  events,
  factionById,
  factions,
  relicById,
  relics,
  starterLoadouts,
  storyIntro,
  type CardDefinition,
  type EventDefinition,
  type FactionId,
  type NodeType,
} from "./data/gameData";
import {
  completeMapNode,
  createBattle,
  createRewards,
  createRng,
  defaultProfile,
  effectiveCost,
  encounterForNode,
  endTurn,
  generateMap,
  getEnemyDefinition,
  getEnemyIntent,
  makeParty,
  playCard,
  postBattleParty,
  restParty,
  shuffle,
  type BattleState,
  type MapNode,
  type PartyMemberState,
  type RewardBundle,
  type RunProfile,
} from "./engine/gameEngine";

type MajorScreen = "menu" | "intro" | "map" | "battle" | "reward" | "event" | "shop" | "codex" | "victory" | "defeat";
type CodexTab = "factions" | "characters" | "cards" | "enemies" | "relics";

interface RunState {
  faction: Exclude<FactionId, "neutral">;
  deck: string[];
  party: PartyMemberState[];
  relicIds: string[];
  fragments: number;
  map: MapNode[];
  depth: number;
  currentNodeId?: string;
  battleNumber: number;
}

interface ShopOffer {
  cards: string[];
  relic?: string;
}

const profileKey = "lacuna-vigil-profile";
const icon = (name: string) => `/assets/icons/${name}.svg`;

const loadProfile = (): RunProfile => {
  try {
    const saved = window.localStorage.getItem(profileKey);
    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
};

const saveProfile = (profile: RunProfile) => {
  window.localStorage.setItem(profileKey, JSON.stringify(profile));
};

const classForFaction = (faction: FactionId) => `faction-${faction}`;

const nodeLabels: Record<NodeType, string> = {
  battle: "Battle",
  event: "Event",
  elite: "Elite",
  shop: "Shop",
  rest: "Rest",
  boss: "Boss",
};

const nodeIcons: Record<NodeType, string> = {
  battle: icon("boss"),
  event: icon("event"),
  elite: icon("elite"),
  shop: icon("shop"),
  rest: icon("rest"),
  boss: icon("boss"),
};

function StatIcon({ name, value, label }: { name: string; value: number | string; label: string }) {
  return (
    <span className="stat-chip" title={label}>
      <img src={icon(name)} alt="" />
      <span>{value}</span>
    </span>
  );
}

function StatusPills({ statuses }: { statuses: Record<string, number> }) {
  const active = Object.entries(statuses).filter(([, value]) => value > 0);
  if (!active.length) return null;
  return (
    <div className="status-row">
      {active.map(([status, value]) => (
        <span className="status-pill" key={status}>
          <img src={icon(status === "weaken" ? "weaken" : status)} alt="" />
          {status} {value}
        </span>
      ))}
    </div>
  );
}

function FactionBadge({ faction }: { faction: FactionId }) {
  if (faction === "neutral") return <span className="faction-badge neutral">Neutral</span>;
  const data = factionById[faction];
  return (
    <span className={`faction-badge ${classForFaction(faction)}`}>
      <img src={data.emblem} alt="" />
      {data.shortName}
    </span>
  );
}

function CardView({
  card,
  cost,
  disabled,
  onClick,
  compact = false,
}: {
  card: CardDefinition;
  cost?: number;
  disabled?: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  return (
    <button
      className={`game-card ${classForFaction(card.faction)} ${compact ? "compact" : ""}`}
      disabled={disabled}
      onClick={onClick}
      style={{ backgroundImage: `linear-gradient(180deg, rgba(8,7,12,.7), rgba(8,7,12,.96)), url(${card.art})` }}
    >
      <span className="card-topline">
        <span className="card-cost">{cost ?? card.cost}</span>
        <span className="card-type">{card.type}</span>
      </span>
      <span className="card-name">{card.name}</span>
      <span className="card-tags">{card.tags.join(" / ")}</span>
      <span className="card-text">{card.text}</span>
      {!compact && <span className="card-flavor">{card.flavor}</span>}
    </button>
  );
}

function PartyPanel({ party }: { party: PartyMemberState[] }) {
  return (
    <div className="party-strip">
      {party.map((member) => {
        const character = characters.find((entry) => entry.id === member.id)!;
        const hpRatio = Math.max(0, member.hp) / member.maxHp;
        return (
          <article className={`party-member ${classForFaction(character.faction)} ${member.hp <= 0 ? "fallen" : ""}`} key={member.id}>
            <img src={character.portrait} alt="" />
            <div className="party-copy">
              <strong>{character.name}</strong>
              <span>{character.title}</span>
              <div className="hp-track">
                <i style={{ width: `${hpRatio * 100}%` }} />
              </div>
              <div className="party-stats">
                <StatIcon name="hp" value={`${Math.max(0, member.hp)}/${member.maxHp}`} label="HP" />
                <StatIcon name="shield" value={member.shield} label="Shield" />
              </div>
              <StatusPills statuses={member.statuses} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

function EnemyPanel({
  battle,
  selectedEnemyId,
  setSelectedEnemyId,
}: {
  battle: BattleState;
  selectedEnemyId?: string;
  setSelectedEnemyId: (id: string) => void;
}) {
  return (
    <div className="enemy-line">
      {battle.enemies.map((enemy) => {
        const definition = getEnemyDefinition(enemy);
        const intent = getEnemyIntent(enemy);
        const hpRatio = Math.max(0, enemy.hp) / enemy.maxHp;
        const selected = selectedEnemyId === enemy.instanceId;
        return (
          <button
            className={`enemy-card ${selected ? "selected" : ""} ${enemy.hp <= 0 ? "defeated" : ""}`}
            key={enemy.instanceId}
            disabled={enemy.hp <= 0}
            onClick={() => setSelectedEnemyId(enemy.instanceId)}
          >
            <img className="enemy-portrait" src={definition.portrait} alt="" />
            <span className="enemy-tier">{definition.tier}</span>
            <strong>{definition.name}</strong>
            <div className="intent-row">
              <span className={`intent intent-${intent.type}`}>
                {intent.name}: {intent.power}
              </span>
            </div>
            <div className="hp-track enemy-hp">
              <i style={{ width: `${hpRatio * 100}%` }} />
            </div>
            <div className="party-stats">
              <StatIcon name="hp" value={`${Math.max(0, enemy.hp)}/${enemy.maxHp}`} label="HP" />
              <StatIcon name="shield" value={enemy.shield} label="Shield" />
            </div>
            <StatusPills statuses={enemy.statuses} />
          </button>
        );
      })}
    </div>
  );
}

function DeckSummary({ run }: { run?: RunState }) {
  const counts = useMemo(() => {
    if (!run) return [];
    const map = new Map<string, number>();
    run.deck.forEach((cardId) => map.set(cardId, (map.get(cardId) ?? 0) + 1));
    return [...map.entries()].sort((a, b) => cardById[a[0]].cost - cardById[b[0]].cost || cardById[a[0]].name.localeCompare(cardById[b[0]].name));
  }, [run]);

  if (!run) return null;
  return (
    <aside className="side-panel deck-panel">
      <h3>Field Deck</h3>
      <div className="deck-counts">
        {counts.map(([cardId, count]) => (
          <div className="deck-row" key={cardId}>
            <span>{cardById[cardId].name}</span>
            <b>x{count}</b>
          </div>
        ))}
      </div>
    </aside>
  );
}

function TopBar({
  run,
  screen,
  setScreen,
}: {
  run?: RunState;
  screen: MajorScreen;
  setScreen: (screen: MajorScreen) => void;
}) {
  return (
    <header className="topbar">
      <button className="brand-mark" onClick={() => setScreen("menu")}>
        <img src="/assets/logo/lacuna-vigil-logo.svg" alt="The Lacuna Vigil" />
      </button>
      <nav>
        {run && screen !== "menu" && (
          <>
            <span className="run-pill">
              <img src={factionById[run.faction].emblem} alt="" />
              {factionById[run.faction].shortName}
            </span>
            <StatIcon name="event" value={run.fragments} label="Memory fragments" />
          </>
        )}
        <button className="nav-button" onClick={() => setScreen("codex")}>
          Codex
        </button>
      </nav>
    </header>
  );
}

export default function App() {
  const rngRef = useRef(createRng(Date.now()));
  const [screen, setScreen] = useState<MajorScreen>("menu");
  const [codexTab, setCodexTab] = useState<CodexTab>("factions");
  const [profile, setProfile] = useState<RunProfile>(() => loadProfile());
  const [selectedFaction, setSelectedFaction] = useState<Exclude<FactionId, "neutral">>("vermilion");
  const [introIndex, setIntroIndex] = useState(0);
  const [run, setRun] = useState<RunState>();
  const [battle, setBattle] = useState<BattleState>();
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>();
  const [reward, setReward] = useState<RewardBundle>();
  const [shopOffer, setShopOffer] = useState<ShopOffer>();
  const [currentEvent, setCurrentEvent] = useState<EventDefinition>();

  useEffect(() => saveProfile(profile), [profile]);

  useEffect(() => {
    if (!battle) return;
    const living = battle.enemies.find((enemy) => enemy.hp > 0);
    if (living && !battle.enemies.some((enemy) => enemy.instanceId === selectedEnemyId && enemy.hp > 0)) {
      setSelectedEnemyId(living.instanceId);
    }
  }, [battle, selectedEnemyId]);

  const startRun = (faction: Exclude<FactionId, "neutral">) => {
    rngRef.current = createRng(Date.now() + faction.length * 97);
    const loadout = starterLoadouts[faction];
    setRun({
      faction,
      deck: [...loadout.deck],
      party: makeParty(loadout.party),
      relicIds: [...loadout.relics],
      fragments: 35,
      map: generateMap(rngRef.current),
      depth: 0,
      battleNumber: 1,
    });
    setIntroIndex(0);
    setScreen("intro");
  };

  const updateProfile = (patch: Partial<RunProfile>) => {
    setProfile((current) => ({ ...current, ...patch }));
  };

  const completeCurrentNode = (nextRun: RunState) => {
    if (!nextRun.currentNodeId) return nextRun;
    return {
      ...nextRun,
      map: completeMapNode(nextRun.map, nextRun.currentNodeId),
      currentNodeId: undefined,
      depth: nextRun.depth + 1,
    };
  };

  const beginNode = (node: MapNode) => {
    if (!run || !node.available || node.completed) return;
    const nextRun = { ...run, currentNodeId: node.id };
    setRun(nextRun);
    if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
      const encounter = encounterForNode(node.type, run.depth, rngRef.current);
      const nextBattle = createBattle(nextRun.deck, nextRun.party, nextRun.relicIds, encounter.enemies, encounter.tier, nextRun.battleNumber, rngRef.current);
      setBattle(nextBattle);
      setSelectedEnemyId(nextBattle.enemies[0]?.instanceId);
      setScreen("battle");
      return;
    }
    if (node.type === "rest") {
      setRun(completeCurrentNode({ ...nextRun, party: restParty(nextRun.party, nextRun.relicIds) }));
      setScreen("map");
      return;
    }
    if (node.type === "shop") {
      const offerCards = shuffle(cards.filter((card) => card.faction === nextRun.faction || card.faction === "neutral"), rngRef.current)
        .slice(0, 4)
        .map((card) => card.id);
      const offerRelic = shuffle(relics.filter((relic) => !nextRun.relicIds.includes(relic.id)), rngRef.current)[0]?.id;
      setShopOffer({ cards: offerCards, relic: offerRelic });
      setScreen("shop");
      return;
    }
    setCurrentEvent(shuffle(events, rngRef.current)[0]);
    setScreen("event");
  };

  const finishBattle = () => {
    if (!run || !battle || !run.currentNodeId) return;
    const node = run.map.find((entry) => entry.id === run.currentNodeId);
    if (!node) return;
    if (battle.phase === "defeat") {
      updateProfile({ losses: profile.losses + 1, highestDepth: Math.max(profile.highestDepth, run.depth) });
      setScreen("defeat");
      return;
    }
    if (node.type === "boss") {
      updateProfile({ wins: profile.wins + 1, highestDepth: Math.max(profile.highestDepth, run.depth + 1) });
      setRun(completeCurrentNode({ ...run, party: postBattleParty(battle), battleNumber: run.battleNumber + 1 }));
      setScreen("victory");
      return;
    }
    const nextReward = createRewards(run.faction, run.relicIds, run.depth, rngRef.current);
    setRun({ ...run, party: postBattleParty(battle), battleNumber: run.battleNumber + 1 });
    setReward(nextReward);
    setScreen("reward");
  };

  const claimReward = (cardId?: string) => {
    if (!run || !reward) return;
    const nextRelics = reward.relicChoice && !run.relicIds.includes(reward.relicChoice) ? [...run.relicIds, reward.relicChoice] : run.relicIds;
    const nextRun = completeCurrentNode({
      ...run,
      deck: cardId ? [...run.deck, cardId] : run.deck,
      relicIds: nextRelics,
      fragments: run.fragments + reward.fragments,
    });
    setRun(nextRun);
    setReward(undefined);
    updateProfile({ highestDepth: Math.max(profile.highestDepth, nextRun.depth) });
    setScreen("map");
  };

  const resolveEvent = (choiceId: string) => {
    if (!run || !currentEvent) return;
    const choice = currentEvent.choices.find((c) => c.id === choiceId);
    if (!choice) return;
    let nextRun = { ...run };
    for (const effect of choice.effects) {
      if (effect.kind === "gainRelic") {
        const relic = shuffle(relics.filter((r) => !nextRun.relicIds.includes(r.id)), rngRef.current)[0];
        if (relic) nextRun = { ...nextRun, relicIds: [...nextRun.relicIds, relic.id] };
      } else if (effect.kind === "gainRareCard") {
        const card = shuffle(cards.filter((c) => c.rarity === "rare" && (c.faction === run.faction || c.faction === "neutral")), rngRef.current)[0];
        if (card) nextRun = { ...nextRun, deck: [...nextRun.deck, card.id] };
      } else if (effect.kind === "gainUncommonCard") {
        const card = shuffle(cards.filter((c) => c.rarity === "uncommon" && (c.faction === run.faction || c.faction === "neutral")), rngRef.current)[0];
        if (card) nextRun = { ...nextRun, deck: [...nextRun.deck, card.id] };
      } else if (effect.kind === "gainFragments") {
        nextRun = { ...nextRun, fragments: nextRun.fragments + effect.amount };
      } else if (effect.kind === "healAll") {
        nextRun = { ...nextRun, party: nextRun.party.map((m) => ({ ...m, hp: Math.min(m.maxHp, m.hp + effect.amount) })) };
      } else if (effect.kind === "damageAll") {
        nextRun = { ...nextRun, party: nextRun.party.map((m) => ({ ...m, hp: Math.max(1, m.hp - effect.amount) })) };
      }
    }
    setCurrentEvent(undefined);
    setRun(completeCurrentNode(nextRun));
    setScreen("map");
  };

  const buyCard = (cardId: string) => {
    if (!run || run.fragments < 35) return;
    setRun({ ...run, fragments: run.fragments - 35, deck: [...run.deck, cardId] });
    setShopOffer((offer) => (offer ? { ...offer, cards: offer.cards.filter((id) => id !== cardId) } : offer));
  };

  const buyRelic = (relicId: string) => {
    if (!run || run.fragments < 75) return;
    setRun({ ...run, fragments: run.fragments - 75, relicIds: [...run.relicIds, relicId] });
    setShopOffer((offer) => (offer ? { ...offer, relic: undefined } : offer));
  };

  const leaveShop = () => {
    if (!run) return;
    setRun(completeCurrentNode(run));
    setScreen("map");
  };

  const selectedLoadout = starterLoadouts[selectedFaction];

  return (
    <div className="app-shell">
      <TopBar run={run} screen={screen} setScreen={setScreen} />

      {screen === "menu" && (
        <main className="screen title-screen">
          <section className="title-stage">
            <div className="title-copy">
              <img className="title-logo" src="/assets/logo/lacuna-vigil-logo.svg" alt="The Lacuna Vigil" />
              <p>
                Lead a three-student archive cell through a collapsing academy where names, laws, and stars are being erased.
              </p>
              <div className="menu-actions">
                <button className="primary-action" onClick={() => startRun(selectedFaction)}>
                  Begin Vigil
                </button>
                <button className="secondary-action" onClick={() => setScreen("codex")}>
                  Open Codex
                </button>
              </div>
              <div className="profile-strip">
                <StatIcon name="boss" value={profile.wins} label="Wins" />
                <StatIcon name="stun" value={profile.losses} label="Losses" />
                <StatIcon name="draw" value={profile.highestDepth} label="Highest depth" />
              </div>
            </div>
            <div className="loadout-panel">
              <h2>Starter Cell</h2>
              <div className="faction-selector">
                {(Object.keys(starterLoadouts) as Exclude<FactionId, "neutral">[]).map((faction) => {
                  const data = factionById[faction];
                  return (
                    <button
                      className={`faction-choice ${selectedFaction === faction ? "active" : ""} ${classForFaction(faction)}`}
                      key={faction}
                      onClick={() => setSelectedFaction(faction)}
                    >
                      <img src={data.emblem} alt="" />
                      <span>{data.shortName}</span>
                    </button>
                  );
                })}
              </div>
              <div className={`loadout-card ${classForFaction(selectedFaction)}`}>
                <h3>{selectedLoadout.name}</h3>
                <p>{selectedLoadout.summary}</p>
                <div className="mini-party">
                  {selectedLoadout.party.map((id) => {
                    const character = characters.find((entry) => entry.id === id)!;
                    return (
                      <figure key={id}>
                        <img src={character.portrait} alt="" />
                        <figcaption>{character.name}</figcaption>
                      </figure>
                    );
                  })}
                </div>
                <div className="relic-row">
                  {selectedLoadout.relics.map((id) => (
                    <span className="relic-chip" key={id}>
                      <img src={relicById[id].icon} alt="" />
                      {relicById[id].name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {screen === "intro" && run && (
        <main className="screen intro-screen">
          <section className="story-panel">
            <span className="eyebrow">Recovered Introduction {introIndex + 1}/3</span>
            <h1>{storyIntro[introIndex].title}</h1>
            <p>{storyIntro[introIndex].body}</p>
            <div className="menu-actions">
              <button
                className="primary-action"
                onClick={() => {
                  if (introIndex < storyIntro.length - 1) setIntroIndex(introIndex + 1);
                  else setScreen("map");
                }}
              >
                Continue
              </button>
              <button className="secondary-action" onClick={() => setScreen("map")}>
                Skip
              </button>
            </div>
          </section>
        </main>
      )}

      {screen === "map" && run && (
        <main className="screen run-screen">
          <section className="run-layout">
            <aside className="side-panel">
              <h2>Vigil Route</h2>
              <p className="muted">Depth {run.depth + 1} / 8</p>
              <PartyPanel party={run.party} />
              <h3>Relics</h3>
              <div className="relic-grid">
                {run.relicIds.map((id) => (
                  <span className="relic-token" title={relicById[id].text} key={id}>
                    <img src={relicById[id].icon} alt="" />
                    {relicById[id].name}
                  </span>
                ))}
              </div>
            </aside>
            <section className="map-panel">
              <div className="map-background" />
              <div className="node-map">
                {run.map.map((node) => (
                  <button
                    className={`map-node node-${node.type} ${node.available ? "available" : ""} ${node.completed ? "completed" : ""}`}
                    key={node.id}
                    style={{
                      gridRow: node.row + 1,
                      gridColumn: node.col + 1,
                    }}
                    disabled={!node.available || node.completed}
                    onClick={() => beginNode(node)}
                    title={nodeLabels[node.type]}
                  >
                    <img src={nodeIcons[node.type]} alt="" />
                    <span>{nodeLabels[node.type]}</span>
                  </button>
                ))}
              </div>
            </section>
            <DeckSummary run={run} />
          </section>
        </main>
      )}

      {screen === "battle" && run && battle && (
        <main className="screen battle-screen">
          <section className="battle-layout">
            <div className="battle-header">
              <div>
                <span className="eyebrow">Turn {battle.turn}</span>
                <h1>{battle.tier === "boss" ? "Boss Domain" : battle.tier === "elite" ? "Elite Disturbance" : "Corrupted Hall"}</h1>
              </div>
              <div className="battle-stats">
                <StatIcon name="energy" value={`${battle.energy}/${battle.maxEnergy}`} label="Willpower" />
                <StatIcon name="draw" value={battle.drawPile.length} label="Draw pile" />
                <StatIcon name="discard" value={battle.discardPile.length} label="Discard pile" />
                <StatIcon name="echo" value={battle.status.echo} label="Echo" />
                <StatIcon name="summon" value={battle.status.summons} label="Attendants" />
              </div>
            </div>
            <EnemyPanel battle={battle} selectedEnemyId={selectedEnemyId} setSelectedEnemyId={setSelectedEnemyId} />
            <PartyPanel party={battle.party} />
            <div className="hand-row">
              {battle.hand.map((cardInstance) => {
                const card = cardById[cardInstance.cardId];
                const cost = effectiveCost(battle, cardInstance);
                return (
                  <CardView
                    key={cardInstance.instanceId}
                    card={card}
                    cost={cost}
                    disabled={cost > battle.energy || battle.phase !== "player"}
                    onClick={() => setBattle(playCard(battle, cardInstance.instanceId, selectedEnemyId, rngRef.current))}
                  />
                );
              })}
            </div>
            <div className="battle-footer">
              <div className="log-panel">
                {battle.log.map((line, index) => (
                  <span key={`${line}-${index}`}>{line}</span>
                ))}
              </div>
              <button className="primary-action end-turn" onClick={() => setBattle(endTurn(battle, rngRef.current))} disabled={battle.phase !== "player"}>
                End Turn
              </button>
            </div>
            {battle.phase !== "player" && (
              <div className="modal-backdrop">
                <section className="result-modal">
                  <h2>{battle.phase === "victory" ? "Memory Stabilized" : "Identity Collapse"}</h2>
                  <p>
                    {battle.phase === "victory"
                      ? "The hostile pattern dissolves into fragments the archive can still read."
                      : "The field record ends in static. The academy will remember the attempt."}
                  </p>
                  <button className="primary-action" onClick={finishBattle}>
                    {battle.phase === "victory" ? "Gather Rewards" : "Record Loss"}
                  </button>
                </section>
              </div>
            )}
          </section>
        </main>
      )}

      {screen === "reward" && reward && (
        <main className="screen reward-screen">
          <section className="reward-panel">
            <span className="eyebrow">Recovered Fragment Cache</span>
            <h1>Choose a Memory Card</h1>
            <p className="muted">Fragments gained: {reward.fragments}</p>
            {reward.relicChoice && (
              <div className="reward-relic">
                <img src={relicById[reward.relicChoice].icon} alt="" />
                <div>
                  <strong>{relicById[reward.relicChoice].name}</strong>
                  <span>{relicById[reward.relicChoice].text}</span>
                </div>
              </div>
            )}
            <div className="reward-cards">
              {reward.cardChoices.map((card) => (
                <CardView card={card} compact key={card.id} onClick={() => claimReward(card.id)} />
              ))}
            </div>
            <button className="secondary-action" onClick={() => claimReward()}>
              Take fragments only
            </button>
          </section>
        </main>
      )}

      {screen === "event" && run && currentEvent && (
        <main className="screen event-screen">
          <section className="event-panel">
            <span className="eyebrow">{currentEvent.eyebrow}</span>
            <h1>{currentEvent.title}</h1>
            <p>{currentEvent.body}</p>
            <div className="event-options">
              {currentEvent.choices.map((choice) => (
                <button key={choice.id} onClick={() => resolveEvent(choice.id)}>
                  <strong>{choice.label}</strong>
                  <span>{choice.description}</span>
                </button>
              ))}
            </div>
          </section>
        </main>
      )}

      {screen === "shop" && run && shopOffer && (
        <main className="screen shop-screen">
          <section className="shop-panel">
            <span className="eyebrow">Night Canteen</span>
            <h1>Trade Memory Fragments</h1>
            <p className="muted">Fragments: {run.fragments}</p>
            <div className="shop-grid">
              {shopOffer.cards.map((cardId) => (
                <div className="shop-item" key={cardId}>
                  <CardView card={cardById[cardId]} compact />
                  <button className="secondary-action" disabled={run.fragments < 35} onClick={() => buyCard(cardId)}>
                    Buy 35
                  </button>
                </div>
              ))}
              {shopOffer.relic && (
                <div className="shop-relic">
                  <img src={relicById[shopOffer.relic].icon} alt="" />
                  <strong>{relicById[shopOffer.relic].name}</strong>
                  <span>{relicById[shopOffer.relic].text}</span>
                  <button className="secondary-action" disabled={run.fragments < 75} onClick={() => buyRelic(shopOffer.relic!)}>
                    Buy 75
                  </button>
                </div>
              )}
            </div>
            <button className="primary-action" onClick={leaveShop}>
              Leave Shop
            </button>
          </section>
        </main>
      )}

      {screen === "codex" && (
        <main className="screen codex-screen">
          <section className="codex-layout">
            <aside className="codex-tabs">
              {(["factions", "characters", "cards", "enemies", "relics"] as CodexTab[]).map((tab) => (
                <button className={codexTab === tab ? "active" : ""} key={tab} onClick={() => setCodexTab(tab)}>
                  {tab}
                </button>
              ))}
              <button className="secondary-action" onClick={() => setScreen(run ? "map" : "menu")}>
                Return
              </button>
            </aside>
            <section className="codex-content">
              <h1>Archive Codex</h1>
              <div className="codex-lore">
                {codexEntries.map((entry) => (
                  <article key={entry.id}>
                    <strong>{entry.title}</strong>
                    <span>{entry.text}</span>
                  </article>
                ))}
              </div>
              {codexTab === "factions" && (
                <div className="faction-grid">
                  {factions.map((faction) => (
                    <article className={`codex-card ${classForFaction(faction.id)}`} key={faction.id}>
                      <img src={faction.emblem} alt="" />
                      <h2>{faction.name}</h2>
                      <p>{faction.lore}</p>
                      <span>{faction.theme}</span>
                      <b>{faction.mechanic}</b>
                    </article>
                  ))}
                </div>
              )}
              {codexTab === "characters" && (
                <div className="portrait-grid">
                  {characters.map((character) => (
                    <article className={`portrait-card ${classForFaction(character.faction)}`} key={character.id}>
                      <img src={character.portrait} alt="" />
                      <h2>{character.name}</h2>
                      <span>{character.title}</span>
                      <p>{character.lore}</p>
                      <b>{character.passive}</b>
                    </article>
                  ))}
                </div>
              )}
              {codexTab === "cards" && (
                <div className="card-codex-grid">
                  {cards.map((card) => (
                    <CardView card={card} compact key={card.id} />
                  ))}
                </div>
              )}
              {codexTab === "enemies" && (
                <div className="portrait-grid">
                  {[...enemies, ...elites, ...bosses].map((enemy) => (
                    <article className="portrait-card enemy-entry" key={enemy.id}>
                      <img src={enemy.portrait} alt="" />
                      <h2>{enemy.name}</h2>
                      <span>
                        {enemy.tier} / {enemy.domain}
                      </span>
                      <p>{enemy.lore}</p>
                      <b>{enemy.traits.join(" / ")}</b>
                    </article>
                  ))}
                </div>
              )}
              {codexTab === "relics" && (
                <div className="relic-codex-grid">
                  {relics.map((relic) => (
                    <article className={`relic-entry ${relic.faction ? classForFaction(relic.faction) : ""}`} key={relic.id}>
                      <img src={relic.icon} alt="" />
                      <h2>{relic.name}</h2>
                      <span>{relic.rarity}</span>
                      <p>{relic.text}</p>
                      <b>{relic.lore}</b>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </section>
        </main>
      )}

      {screen === "victory" && (
        <main className="screen finale-screen">
          <section className="finale-panel">
            <span className="eyebrow">Run Complete</span>
            <h1>The Last Bell Holds</h1>
            <p>
              The academy remains wounded, but not erased. Your cell returns with enough memory to keep one more dawn attached to the world.
            </p>
            <button className="primary-action" onClick={() => setScreen("menu")}>
              Return to Title
            </button>
          </section>
        </main>
      )}

      {screen === "defeat" && (
        <main className="screen finale-screen defeat-screen">
          <section className="finale-panel">
            <span className="eyebrow">Run Ended</span>
            <h1>The Record Breaks</h1>
            <p>
              The Witness seal cools in your hand. Somewhere in Asterfall, a blank page waits for another attempt.
            </p>
            <button className="primary-action" onClick={() => setScreen("menu")}>
              Return to Title
            </button>
          </section>
        </main>
      )}
    </div>
  );
}
