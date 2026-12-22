# Skills & awakenings C — 13 September 2026

Continues the complete Visual polish B archive, retaining Version 10 / package 1.0.1 and V9 save schema 9. Implements the user's request for a healing awakening, two selectable mana skills per spirit, varied skill animations and a once-per-battle ultimate awakening.

## Player-visible changes

- All 56 spirits have their existing mana skill plus one named alternative. Equip one of the two from the selected-spirit panel during unlocked planning. Costs remain the spirit's existing full-mana cost.
- **Renewal**, the third awakening option, heals the two most injured living allies for 8% of each recipient's maximum HP after every successful mana cast. This fixed heal does not scale with healer potency. The caster may receive it; fallen spirits cannot.
- **Ascendance**, the fourth awakening option, replaces the first full-mana cast each battle with an elemental ultimate. It becomes available when choosing the permanent awakening at two stars. The once-per-battle limit belongs to each spirit, survives revival, and resets when a new battle is built.
- Eight ultimates: Worldfire, Sovereign Tide, Worldtree Awakening, Heavenstorm, Absolute Winter, Total Eclipse, Dawn of Aether and Celestial Collapse. Each has its own animated effect and pixel-text name banner. See `SKILL_CATALOG.md` for exact effects.
- Alternative skills use 30 distinct behavior recipes: targeted/area attacks, chains, piercing lines, teleports, multi-hit attacks, execution, lifesteal, healing, regeneration, cleanse, shields, buffs and mana support. Some spirits share behaviors, as requested, with elemental colors and individual skill names.
- All original mana skills now receive effects from the same animation system while retaining their original combat resolution. There are 35 ordinary effect families, one Renewal family and eight ultimate families, drawn as crisp pixel cells. Effects display at actual affected positions and distinguish allies from enemies.
- The new R/U awakening marks appear alongside existing F/G marks. An Ascendance mark changes after its ultimate is spent, and the inspector reports its status. The four-choice awakening modal and selected-skill cards include descriptions.
- AI two-star formations can use all four awakenings. From round four, AI spirits can equip their alternatives. This uses the existing awakening RNG draw and a deterministic skill assignment; it adds no random draws to roster generation.
- `skills-gallery.html` provides a standalone animation review with all 56 spirit choices, playback and frame controls. Title/menu changelog and help text describe the update.

## Combat and compatibility

The original `castAbility` resolver is unchanged. A deterministic dispatcher calls it for original skills, resolves alternatives/ultimates through existing damage/heal/shield/buff helpers, then records effects. Animation code never consumes combat RNG and does not determine damage or timing.

Normal casts keep the existing 360 ms cast lock and at least 500 ms attack cooldown. Ultimates use an 800 ms cast lock and at least 900 ms attack cooldown. Ordinary effects last 800 ms; ultimate effects last 1,650 ms. All run from the battle simulation clock, including speed and pause. Reduced motion suppresses the new animated overlay without changing combat. Existing Echo Shell refunds and revival mechanics are preserved; neither refreshes an ultimate.

Existing save namespaces and schema remain unchanged. Default primary selection is represented by the absence of the new optional field; only the alternative writes `skillChoice: "alternate"`. The existing `awakening` field accepts `renewal` and `ascendance` on two/three-star units. `ultimateUsed` is battle-only and is never accepted from a saved formation. Loadouts persist in Local Duel snapshots, online private saves, sanitized formations, reconnect replay and Hardcore graveyard records.

Server changes are limited to importing the shared catalog and extending three existing formation/graveyard sanitizers. The message envelope, reconnect/token flow, room lifecycle, commander protocol and all other server code remain unchanged. The server still clears its submitted formation for unlocked next-round planning; the client restores its own existing private save in that phase. Deploy client/server together between matches.

Shared map rules, all 388 existing public PNG assets, art overrides, settings, title flow, economy, launch commands and hosting files are unchanged from Visual polish B. No new runtime dependency, deployment, save migration or new roster ID is introduced. The user's prior biome corrections remain in place.

## Checks actually performed

- Recovered polished baseline ZIP: CRC passed, 558 files; original eight-suite `npm test` passed before edits.
- Final `npm test`: exit 0, 10 suites, 86 named tests plus four standalone programs; zero failures. Environment: Node v24.19.0, npm 11.9.0.
- Shipped client functions were exercised in the existing modeled DOM/storage harness. Every original skill matched the original resolver's unit-state outcome; all 56 alternatives and all eight ultimates cast successfully. Checked exact Renewal targets/heals, ownership/phase locks, save/reload, merging, one ultimate per battle, revival and deterministic replay.
- Real Node HTTP and WebSocket checks covered the actual server, new JS/CSS/gallery delivery, formation sanitization, replacement sockets, battle replay and next-round locked planning. All existing suites also pass.
- JavaScript syntax and local asset references checked. Native SVG frames for all 44 effect families were generated; representative rendered animation frames and the contact sheet were visually inspected.
- Existing preservation fixtures retained. Twelve named client-function changes are documented against polish B in a separate before/after fixture. Nineteen protected client functions differ cumulatively from the original V10 fixture; the other 242 retain their original hashes. Server preservation checks permit only the three explicitly listed sanitizers plus the catalog import.

**Remaining acceptance:** no browser layout/mobile pass, full browser battle or two-device manual playtest is claimed. The preceding browser policy explicitly blocked local navigation; no alternate route was used. Native asset review and Node simulation/socket tests do not establish browser performance or competitive balance.

## Focused manual acceptance

1. On desktop and phone, inspect owned/bench/enemy units. Verify two readable cards, visible mana costs, locked choices during combat and a usable four-choice awakening modal.
2. With Renewal, injure at least three allies, cast, and check healing reaches the two lowest HP percentages. Confirm no resurrection and no heal from a stunned/undercharged cast.
3. With Ascendance, watch first full mana, later casts, revival and the next battle. Check one ultimate per spirit per battle, correct status mark and selected later skill.
4. Review all eight ultimate colors/patterns, ordinary attacks, support effects and damage labels at 1×/2× speed, pause and reduced motion.
5. Reload solo and Local Duel saves; reconnect both devices during battle and planning with mixed skills/awakenings. Complete a Standard and Hardcore match to assess balance and casualty behavior.

The coefficients are implemented playtest values, ready for the creative lead's balance feedback. No later creative milestone or respec system is presumed approved.
