# Rogue Dice

Original mobile-friendly dice-building roguelike by Noah Stambovsky.

Play: https://www.noahstambovsky.com/rogue-dice/

See [RULES.md](RULES.md) for the complete rulebook, examples, tutorial, and Casual/Hard target maps.

## Permanent die enhancements — October 31, 2026

Bonus (+12 Chips), Mult (+2 Mult), Lucky (20% +10 Mult; independently 10% $3) and Glass (×2 Mult; 25% shatter chance after playing) are available through new shop action cards. Each die has one replaceable enhancement slot; existing Gold Leaf, loading, paint, Haunt and Radiance stack separately. Enhancements replay on retriggers. Glass checks once per unique played die and replaces a shattered die with a plain one, preserving source, set profile and tray size but losing all investments. Lucky previews are estimates; classification is selected before actual chance rolls, and the resolved trace is saved before animation.

Eight new Gods: Engraver, Foundry, Cantor, Clover, Glasswarden, Glazier, Collector and Reliquary. Inspect badges and selected-die details, or Help → Card collection → Enhancements. Schema 11 migrates existing runs without changing their dice, funds or builds.

## Current edition

- Four starting dice in most sets; 20 unlocked sets change faces, color weights, resources and strategy. Unlocked colors reroll with values; held dice retain both.
- A separate fixed four-dice submission cap, regardless of tray size.
- Pair, Two Pair, Triplet, Quads, Runs of 3–4, and Color Pacts of 3–4.
- Highest Die fallback if no other legal hand exists, with intentionally weak +2 Chips / +0.25 Mult Studies.
- Pure Run, Prism Run, and Twin Pacts combo bonuses, using existing Run/Two Pair Studies and Gods.
- Automatic selection of the strongest qualifying hand and legal subset search.
- 114 Dice Gods, 41 vouchers, and 56 action cards.
- Smaller five-offer markets with one randomized Study and recent-offer cooldowns. Foresight can add one God option.
- Weighted legendary extra-die offers, first available after Ante 1, with higher and escalating costs.
- Exact numerical odds for trays of 4–8, optimal-hold odds for 0–3 dedicated rerolls, fixed-color combo odds, and exact three-hand shared-reroll opening-round checks underpin scores. See [BALANCE.md](BALANCE.md); reproduce with `npm run balance`.
- Pair has 8 base Chips ×2 Mult, +6 Chips / +0.5 Mult Studies, +1 same-color Mult, smaller Pair multipliers, and slower Echo growth. The Hermit supports a four-die tray.
- Echo growth resets on sale and on rebuy.
- Active Gods fire in configurable left-to-right rack order. Touch controls and desktop drag reorder the rack; the preview follows the same rules.
- Striker/Refrain/Resonator enable bounded die-repeat chains; Oath trades a reroll for ×2 Mult. Replayed effects never duplicate permanent growth.
- Echo, Wayfarer, Ember and Kaleidoscope earn visible progress toward two-choice evolutions after five relevant hands. Sale resets evolution; schema-7 migration retains saved runs and rack order.
- On-table scoring driven by exact engine steps: lifting dice, glowing Gods, distinct +Mult/×Mult effects, rising optional native audio, round-score transfer, target break, and payout count. Full/Fast/Instant speed and separate sound preferences persist. A hand commits once before the visual sequence; skipping, fast-forwarding, hiding the tab, and reloading cannot score twice.
- Casual linear targets without bosses; Hard escalating targets with bosses on Antes 3 and 6 and smooth target growth. A saved d20 draw selects one of 20 handicaps on entry, avoiding repeats; resources and reveal acknowledgement apply once.
- Inspectable color counts and provenance; four monochrome Gods plus The Divide, mutually exclusive palette licenses, varied-color rewards, four permanent Seals, and four round-long Washes. Temporary paint overrides Gods and licenses without erasing originals.
- Saved-run migration preserves existing trays and builds. Existing trays retain their three or four base dice; new runs start with four. Ghost Echo growth is cleared if the God is no longer owned.
- Compact iPhone SE landscape gameplay, with inspect dialogs for cards and effects.

## Run locally

No build, dependencies, backend, or API keys.

```sh
npm test
npm start
```

Open http://localhost:8767. `engine.js` owns rules, transactions, weighted markets, save migration, and scoring traces. `bosses.js` defines twenty handicaps and saved-draw selection; `presentation.js` handles table effects, Web Audio, three speed modes, and cancellation. `catalog.js` contains all card definitions and rarity weights. `app.js` handles the interface, preferences, and automatic local saving. System font fallbacks work if Google Fonts is unavailable.

Tests cover rules, cap enforcement, scoring, Highest Die, all effect families, shop economics and cooldowns, sampled rarity, Echo resale, save migration, modes/bosses, and complete runs. Browser QA checks scoring animations and skip safety, shop transactions, colors, cap enforcement, collection browsing, and small-screen layouts.

## Own instance and launch readiness

Run `npm run build` to create a clean standalone `dist` site with the game, practice, fonts and original art. Fork-and-deploy instructions: [SELF_HOST.md](docs/SELF_HOST.md). Current capacity and proposed optional accounts/cloud saves: [ACCOUNTS_AND_SCALE.md](docs/ACCOUNTS_AND_SCALE.md). Accounts are not enabled yet.

## Deploy

Push source to GitHub first. Generate `dist` with `npm run build`; for the existing personal site, copy the fourteen game/practice files and assets into `rogue-dice/` inside the complete current website bundle. Keep the personal site’s own headers and redirects. Commit the integration and deploy the complete bundle to Pages project `noahstambovsky`, branch `main`. Never deploy the standalone folder alone over the personal site. See the hosting guide above.

## Presentation and boss QA

130 automated checks cover rules, all boss-effect families, saved draws, preference migration and timing presets. Browser QA verifies on-table step order, clear/payout events, sound controls, slower Full/Fast/Instant behavior, mid-sequence reload/fast-forward single-commit safety, persistent d20 reveal, and SE viewports down to 568×232. Native Web Audio starts only on a user gesture when sound is enabled. No audio files or copied game assets are used. Reduced-motion preferences suppress flying/shaking effects.

## Original pixel art theme

The table uses original SVG pixel portraits and a locally hosted OFL Pixelify Sans font. Deploy the assets directory alongside the public game files; font licensing is included in assets/font-license.txt. Rebuild portraits with `node tools/build-art.mjs`. The visual theme preserves existing saved runs and scoring.

## Rolling colors and active vouchers

Fresh dice roll values and colors independently. Held dice preserve both; Seals and Blood & Ink lock a die’s color for the run. Washes/Gods/licenses mask underlying paint in the usual order. Vouchers beside Stakes map lists only owned vouchers and purchased levels. Eight Gods now have two evolution paths each. Save schema 8 migrates older dice to locked colors to preserve prior permanent paint; begin a new run to try the rolling palette.

## Build variety expansion — October 29, 2026

52 Gods, 29 actions, 21 vouchers. New strategies support Quads, Color Pacts, locked versus rolling colors, crafted dice, small hands, and conditional retriggers. Four Pillars and Pactkeeper add two evolution branches each (ten evolving Gods total). Markets still normally show five offers, with one Study; extra dice retain their legendary weights and existing caps. Use Card collection for all effects and Vouchers for purchased upgrades. Schema 9 fills new voucher fields with zero while preserving schema-8 rolling/locked colors, money and evolution paths.

## Unlocked Dice Sets and Hard rebalance — October 30, 2026

New run offers all 19 dice sets immediately, in either mode. Inspect exact per-die face/color weights before starting and through Set during play. Sealed Fate lets you choose two starting Seals; Echo Chamber adds optional shop duplication tokens; Haunted Bones adds three Ritual actions. Set metadata, weighted profiles and enhancements save in schema 10; prior runs migrate to Standard and retain their dice, purchases and evolution paths.

Portrait, Beacon, Tribune and Conductor bring the catalog to 56 Gods. Striker is common and gives two additional first-die triggers. Crowned dice use their top two natural faces. Retriggers replay eligible die effects, including Portrait, permanent Radiance and Haunted Chips, without recursively firing other retrigger Gods. Wayfarer and Pactkeeper grow with qualifying committed hands. Four Pillars evolves after three Quads; prior progress is clamped safely while retaining chosen paths.

Hard Ante bases are 100, 220, 450, 900, 1800, 3600, 7200, 14000 with stage factors 1/1.3/1.65 and boss factor 1.8; the extra post-boss doubling is gone. Equilibrium doubles targets. First/second boss targets are 810/6480; final target is 23100. Iron Hand costs one starting reroll; Hush and Three’s Company restrict only the first scoring hand. Glass Ceiling reduces multiplier bonuses by 25%.

`npm test` includes real, earned Hard victories alongside unit/regression checks. The historical 760-run audit covered the original 19 variants. The same command now includes Standard (800 runs). Run `node balance/full-runs.mjs 20 '' hard,casual`. The shop policy uses counterfactual estimates from a separate random source, never future game rolls or offers. Actual purchases use earned funds; actual play never injects dice results, Gods, or upgrades. `balance/full-run-results.json` records every set/mode summary and up to three full winning traces per combination. These are small-sample automated-policy results, not player win rates.

Deploy **sets.js** as well as the original public modules and assets directory.

## Selected-die inspector

Selecting a die shows its current face/color, held status and permanent enhancements. A Crowned callout appears whenever the selection contains a Crowned die and identifies which dice qualify. Crowned means the top two natural faces (5–6 on d6, 3–4 on d4); it has no innate score bonus. Full details lists each selected die’s color overrides, loading, Haunted/Radiant effects and exact underlying weights. On portrait phones the summary appears beneath the dice; landscape and desktop use the side panel. Selection, holding and clearing update the details immediately.

## Readable type and guided practice — October 31, 2026

Numbers and explanatory copy use bundled Atkinson Hyperlegible regular/bold fonts, with system sans fallbacks. No installed Apple/Arial font is required; the OFL license is in assets/readable-font-license.txt. Pixel portraits and the arcade identity remain.

Help opens a concise Pick → Preview → Play guide, hand table and optional advanced sections. Play hand replaces Score hand, Reroll has a separate remaining counter, the main controls and action-card area have question-mark help, and detailed scoring steps are hidden until requested. Selecting dice is explicitly labeled as a preview.

First-time visitors can choose a guided practice or play independently. Help → Learn to play opens tutorial.html, a separate two-round, 13-step practice sequence using the real engine with explicit preset rolls and shop offers. It teaches previews, playing, holding, rerolling values/colors, Studies, Gods and Crowned retriggers. Practice never reads/writes the saved-run key; only onboarding/completion flags are stored separately. Returning resumes the original run. The practice model has regression checks for 32 + 81 points, earned shop purchases and the final 760-point combo.

Public files now also include tutorial.html, tutorial.css, tutorial.js and tutorial-model.js plus the three readable-font assets. No engine, balance or save-schema change.

## Animation speeds

Full keeps the slow, readable step-by-step sequence. Fast retains every engine scoring event with rapid pulses, multiplier hits, optional audio and final payout; its shared 1.8-second chain budget plus short finish stays around 2.6 seconds, with a 2.8-second completion guard. Instant skips animation. The preference persists; practice also supports all three speeds. Scores commit once before any presentation.

## Optional hand-finding assist

Best hand is hidden by default, including existing runs without an explicit opt-in. New run has an unchecked “Enable Best hand assist for this run” checkbox. The choice is stored alongside the local run and survives reload; canceling setup does not change the current run. Every new run defaults to off. Highest Die retains its existing whole-tray fallback rule; selecting one die while a regular hand exists now explains why it is unavailable.

## Crimson Vault visual redesign — October 31, 2026

Minimal black/red casino-and-dungeon styling is in `theme.css`, loaded after the legacy behavioral/layout foundation. Readable bundled type, flat crimson actions, etched monochrome God art and quiet borders replace green felt, scanlines and embossed text. Four mechanical die colors remain distinct. Desktop uses a horizontal status strip, horizontal God rack, central table and right inventory. Compact landscape keeps the table controls onscreen with scrollable side inventories; portrait follows a vertical flow. Primary Play/Reroll actions precede secondary tray tools. Practice, shop, setup, inspection and collections share the new materials. Include **theme.css** in every public build; the standalone builder includes it automatically. No rules, economy or save-schema changes.

## Neutral Standard set

Standard is the first selectable set and the default for fresh visitors: four ordinary d6 dice, equal face/color weights, three hands, three rerolls, four God slots, three action slots and $8. No starting Gods, actions, vouchers, enhancements or special rules. Returning saves are retained, and their current set is still selected when opening New run. All twenty sets remain unlocked.

## Hard Endless
Hard victories can continue through a shop into Ante 9 without losing the build or collecting the final reward twice. Existing saved Hard wins qualify. Every Endless ante ends with a saved boss draw; the pool recycles after all twenty, avoiding immediate repeats. Ante bases after 8 use `14000 * 2^(n + n*(n-1)/16)`, where n=ante-8. Stage factors are 1/1.3/1.8. Original 24-round targets and Casual remain unchanged. Targets saturate at 1e300 for numerical safety. The rolling Stakes map shows nearby future antes; scores >=1e9 use scientific notation.

### Open Market mode

Choose Open Market in New run with any dice set and the usual Best hand assist option. The shop has category tabs for the complete God, action, voucher and Study catalogs. Actions and Studies can be purchased repeatedly without refreshing. Owned Gods and capped vouchers leave the catalog; normal slot limits, palette exclusions and the eight-die limit still apply. Targets follow Hard with an additional ×1.35 per elapsed ante. After Ante 8, continue into Endless with the same catalog and build.

Action cards can be sold for $1 during play or in shops in every mode. In Hard and Open Market Endless, numerical vouchers can be purchased beyond their campaign caps and their effects stack. Dice count, palette licenses and the one-time God resale upgrade retain their limits.

### Catalog expansion and market search

Adds 50 Gods, 20 action cards and 20 vouchers. The complete new catalog, prices and effects are documented in [CATALOG_EXPANSION.md](docs/CATALOG_EXPANSION.md). Open Market searches names, effects and item types across all categories; clearing search returns to the selected category. All mode targets are rounded to whole numbers after set and mode scaling. Schema 12 preserves existing builds and initializes new vouchers to zero. All additional numerical vouchers stack beyond two campaign levels in Endless. Prices and bonuses are initial balance settings, not a claim of equal strength across all builds.
