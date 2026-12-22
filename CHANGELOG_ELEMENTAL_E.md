# Elemental E — 17 October 2026

Continues the complete Balance D release without rebuilding systems.

## Combat and visuals

- New Opening Tide at 3+ deployed Water units, once per team per battle. Fixed pre-defense damage is 40 + 20 × (count − 3), capped at eight units / 140. It resolves at 900 simulation milliseconds, independently of graphics, speed settings or wall-clock timers.
- Tide eligibility and strength snapshot at battle creation. Both teams' due targets are collected before resolution. Damage uses existing armor, reduction, shield, hit and defeat/revival handling; no caster/item/bond/affinity amplification, brush dodge, crit, mana gain or on-hit procs.
- Pixel wave body, curled foam and spray; deeper/larger waves by count, with a second crest at five. Player waves travel upward and enemy waves downward. Impact splashes use the actual victims' positions.
- Distinct basic attack geometry for all eight elements: flame trails, rolling water splashes, leaf/vine trails, jagged lightning, ice fragments, shadow cuts, radiant stars and arcane runes. Assassin, Vanguard and Ranger accents distinguish roles. Offensive skills retain their existing pattern plus elemental detail. These are elemental/role families, not 56 individually drawn attack sheets.
- Water wave skills and Sovereign Tide now use rolling crests. No mana skill or ultimate coefficients changed.
- Updated Water bond descriptions, title version/changelog, cache keys and effect gallery. Gallery adds basic attacks and 3-/5-Water options.

## Compatibility and checks

- V9 save schema, multiplayer protocol/server, reconnect handling, shared rules, launchers, hosting, custom-asset priority and all 388 existing public PNG assets are unchanged.
- New battle-only tide state is rebuilt from formations; it is never stored in a save or sent as a new protocol field. All participants must run the same release.
- `npm test`: 12 suites passed, 97 named cases plus four standalone programs. Includes real HTTP/WebSocket tests, original/alternate skill balance, all eight ultimate budgets, save compatibility, replay determinism, pixel assets and reduced motion.
- Six new tests cover 1–8 thresholds, deployment/bench, one-shot/revival reset, 900ms timing, defenses, both teams, source death, deterministic replays, all eight shapes, wave size/direction and bounded RNG-free effects. Final targeted rerun: 18/18.
- Four original functions have narrowly documented E exceptions: opening effects, update loop, basic attack visual emission and Water bond text. Prior exception chains remain enforced.
- Native rendering: 28 tide frames and 12 attack frames generated from actual shipped effects; representative frames visually inspected. GIFs included. No successful live browser playtest is claimed.
- New Water synergy has functional verification, not a measured multiplayer win-rate study. Next useful check: live device playtest for effect density and 3-/5-Water formation balance.
