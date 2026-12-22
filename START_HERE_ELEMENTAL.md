# Aetherboard Arena · Version 10 / 1.0.1 · Elemental E

Extract the complete `aetherboard_v10_1_0_1_elemental.zip`. With Node.js 22 or newer, open this folder in a terminal and run:

```sh
npm start
```

Open http://localhost:8080. No installation or build step is required. Existing Windows/Linux launchers and hosting configuration remain valid. Use the same release on both multiplayer clients and the server; update between matches.

- Each element now has its own basic-attack geometry, with extra role accents, and offensive mana skills carry elemental impact details.
- Water skills use rolling foam crests. Sovereign Tide has two large sweeping crests; its Balance D gameplay numbers are unchanged.
- Deploy at least **3 Water spirits** to launch **Opening Tide** once per battle. It hits every living opponent at 0.9 seconds. Three deal **40**, four **60**, five **80**, six **100**, seven **120**, eight **140** damage per opponent before armor and damage reduction. Shields absorb it. Five or more create a visibly larger double crest.
- Only deployed living Water units at battle creation count; duplicate spirits count, bench units do not. Both teams can trigger it. It costs no mana, has no caster scaling, does not crit, and grants no mana or on-hit effects. A launched tide survives its source units' defeat. Reviving or calling the start hook again cannot trigger a second tide.
- The existing percentage Water damage bonus remains separate. Opening Tide does not multiply it again. No Water heal, slow or stun was added.
- Reduced-motion settings suppress the moving overlay without changing battle results.

Visit http://localhost:8080/skills-gallery.html for selectable skill/ultimate/basic attack effects and 3-/5-Water previews. The included GIFs are rendered from the shipped SVG code, not browser playtest recordings.

Run `npm test` for the full suite; `npm run test:elemental` focuses on the new feature. All 12 suites passed (97 named cases plus four standalone server/rules programs). Full browser playtesting remains unverified. New team-synergy tuning is an initial conservative pass, not a measured win-rate guarantee.

Read `CHANGELOG_ELEMENTAL_E.md` and `AETHERBOARD_HANDOFF.md` for details and history.
