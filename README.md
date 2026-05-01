# The Lacuna Vigil

Original dark fantasy / cosmic horror card RPG prototype built with React, TypeScript, and Vite.

## Run Locally

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal, usually `http://127.0.0.1:5173/`.

## Useful Commands

```bash
npm run dev       # start local browser prototype
npm run build     # type-check and production build
npm run assets    # regenerate SVG placeholder assets and prompts
```

## Project Structure

- `src/App.tsx` - screens, run flow, combat UI, codex, shop, rewards.
- `src/data/gameData.ts` - editable factions, characters, cards, relics, enemies, story, starter decks.
- `src/engine/gameEngine.ts` - combat resolution, map generation, rewards, party persistence.
- `public/assets/` - generated original SVG placeholders.
- `prompts/` - future illustration prompts with stable replacement filenames.
- `data/` - content index and notes for non-code editing workflows.
- `DESIGN.md` - world, mechanics, factions, and asset replacement plan.

## Prototype Scope

- 4 original factions.
- 12 playable characters.
- 92 cards.
- 20 relics.
- 12 normal enemies, 4 elites, 4 bosses.
- Branching roguelike route with battle, event, elite, shop, rest, and boss nodes.
- Single-player turn-based card combat with shared deck, willpower, shield, bleed, weak, vulnerable, stun, echo, summon, distortion, retain, and comeback cards.
- Meta-lite local profile for wins, losses, and highest depth.

## Originality Note

This prototype uses an original title, world, factions, characters, card names, lore, UI treatment, and placeholder artwork. It aims for a high-level dark academy / memory-collapse card RPG mood without copying names, characters, lore, UI layout, or artwork from any reference game.
