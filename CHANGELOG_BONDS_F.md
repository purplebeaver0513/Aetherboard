# Bonds F — 17 October 2026 (Toronto)

Continues the complete Elemental E release. Implements the user's request for a custom mechanic for every type, with distinct mid-battle triggers and timed dark-type returns.

- Added `public/type-bonds.js`: eight-element catalog, 3-/5-spirit tiers and battle-local state. Existing Water Opening Tide is retained unchanged in the skill engine. Seven new mechanics react to attacks, casts, injury, periodic healing or lethal damage; no additional round-opening attacks were added.
- Fire Kindling, Nature Living Grove, Electric Overload, Ice Frostguard, Shadow Last Echo, Light Dawn Ward and Arcane Resonance. Exact numbers and scope are in `START_HERE_BONDS.md` and the in-game type details.
- Last Echo occurs after ordinary item revival, once per Shadow spirit. Returns at 40% HP for 3/5 seconds, can be killed early, cannot have its timer extended by healing, and cannot reset a used Ascendance. Active echoes are finally defeated before battle survivor and Hardcore casualty reports. Grave Idol and normal-mode roster rules remain unchanged.
- Added eight pixel animation patterns (seven triggers plus echo dissolution), a persistent echo outline/countdown, expandable synergy details and gallery controls. All eight basic-attack families, 44 previous skill families, original PNG art, custom-image overrides and title/menu flow remain intact.
- Preserved the Balance D skill/ultimate catalog byte for byte. Server, shared map/rules file, save schema, multiplayer wire protocol, hosting and launchers are unchanged. New fields live on combat units/combat only; they do not enter player inventory saves.
- Integration hooks: battle creation, update clock, successful basic hit, successful mana cast, surviving injury, death and end-of-battle cleanup. No new random draws, wall-clock timers, network operations or runtime dependencies. All participants must use this release.

## Checks actually performed

- `npm test`: all **13 suites passed**, **109 named cases + 4 standalone programs**. Existing HTTP, WebSocket/reconnect, client/save, map, art, animation, skill and balance checks passed.
- `tests/type-bonds-test.mjs`: 12 cases cover all elements at 2/3/4/5/8, bench exclusion and snapshot counts, Fire hit counters/burn, Electric distinct-target caps, Nature pulse timing/living-source requirement, Ice cast/cooldown, Light cleanse/one-shot/lethal behavior, Arcane cast counting and mana recipients, Shadow item priority/timer/healing/early death/ultimate preservation, Hardcore cleanup/new battle reset, per-element seeded replays, and eight effect patterns/reduced motion.
- Original protected-function hash checks now chain a narrow eight-function F fixture after E. New post-baseline functions (cast adapter and combat visual markup) are also updated and exercised by the existing skill/render tests.
- Native preview: 44 frames rendered from the shipped SVG code using actual game sprites. Representative trigger and final-death frames inspected. The GIF is an animation sample sheet, not a browser screenshot or actual battle recording.
- Live browser/device playtesting remains unverified. Functional tests establish trigger behavior, not balanced win rates or device frame-rate acceptance. Next useful work: playtest mixed 3-/5-type formations, echo visibility, effect density and Hardcore outcomes on real devices.
