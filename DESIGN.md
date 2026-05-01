# The Lacuna Vigil Design Slice

## World

Asterfall Academy is a secret boarding academy, observatory, and emergency archive built at the edge of a world-collapse phenomenon called the Lacuna. The Lacuna erodes names, personal histories, and eventually the laws of reality. The player is a newly inducted Witness who leads three-student archive cells into corrupted academy domains to recover memory fragments.

Tone targets: melancholic, gothic, elegant, cosmic horror, premium anime-game atmosphere.

## Core Loop

1. Choose a starter cell from one of four factions.
2. Read a short three-part story intro.
3. Progress through a branching roguelike route.
4. Resolve battles, events, shops, rests, elites, and a final boss.
5. Add card rewards, claim relics, and preserve party HP across the run.
6. Record wins, losses, and highest depth locally.

## Battle System

The party uses one shared deck and willpower pool. Each turn draws a hand of cards, spends willpower, selects enemy targets, and ends turn into enemy intent resolution.

Implemented mechanics:

- Damage and shield
- Bleed damage over time
- Weaken and vulnerable
- Stun
- Echo repeats part of a card effect
- Summoned attendants strike at end of turn
- Distortion discounts card costs
- Retain keeps selected cards between turns
- Comeback effects improve below half party health
- Relic hooks for energy, shields, bleed, draw, summons, rests, and survival

## Factions

Vermilion Covenant: aggression, sacrifice, bleed, comeback turns.

Ivory Ledger: shielding, retention, weak/vulnerable control, stuns.

Hollow Canticle: echo, resonance, summons, stabilizing shields.

Umbral Prism: draw, discard, distortion, vulnerable tempo.

Hybrid builds are encouraged through rewards that mix faction and neutral cards with occasional off-faction cards.

## Content Counts

- 4 factions
- 12 playable characters
- 92 cards
- 20 relics
- 12 normal enemies
- 4 elite enemies
- 4 bosses
- 6 background placeholders
- Required icon, frame, portrait, emblem, boss, and UI placeholder sets

## Replacement Asset Plan

All generated SVG assets are original placeholders under `public/assets/`. Replace files in place to upgrade art without code changes. Future illustration prompts are in `prompts/` and reference target filenames directly.

Priority replacement order:

1. `public/assets/backgrounds/bg-title-screen.svg`
2. `public/assets/logo/lacuna-vigil-logo.svg`
3. 12 character portraits
4. 4 boss illustrations
5. Enemy portraits
6. Card art and UI/card frame polish

The SVG generator can be rerun with `npm run assets`, but doing so will overwrite generated placeholders.
