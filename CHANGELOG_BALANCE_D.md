# Balance D — 14 September 2026

Incremental update to Version 10 / package 1.0.1. Implements the user's request to nerf **Ascendance** and balance the two swappable mana skills.

## Ascendance nerf

All eight ultimates keep their names, animations, full-mana requirement and once-per-spirit-per-battle limit. The ultimate still replaces the first normal cast; revival does not refresh it.

Here **P** means current ability power and **A** means current attack. Existing mitigation and type modifiers still apply.

| Ultimate | Direct damage before → now | Other reductions |
|---|---|---|
| Worldfire | 300P + 0.8A → **230P + 0.62A** | Burn 30P/s for 4s → **22P/s for 3s**. |
| Sovereign Tide | 190P + 0.45A → **135P + 0.32A** | Slow 3s → **1.8s**; allied heal 90P + 8% max HP → **55P + 5%**. |
| Worldtree Awakening | 170P + 0.4A → **125P + 0.28A** | Stun 1.2s → **0.7s**; heal 100P → **65P**; regeneration 16P/s for 5s → **10P/s for 4s**. |
| Heavenstorm | 280P + 0.65A → **205P + 0.48A** | Targets 8 → **5**; loss per jump 7% → **12%**; stun 0.9s → **0.55s**. |
| Absolute Winter | 170P + 0.45A → **125P + 0.32A** | Stun 1.5s → **0.85s**; slow 3s → **2s**; allied shield 100P → **65P**. |
| Total Eclipse | 200P + 0.6A → **145P + 0.45A** | Execute bonus 40% → **25%**; self-heal share 20% → **12%**. |
| Dawn of Aether | 130P + 0.3A → **90P + 0.2A** | Allied heal 150P + 8% max HP → **100P + 5%**; shield 100P → **60P**. Cleanse retained. |
| Celestial Collapse | 260P + 0.6A → **195P + 0.45A** | Self-shield 180P → **110P**; mana refund 20 → **10**. |

## Two-skill balance

**All 56 pairs reviewed; 46 alternatives retuned.** Original first-skill operations and mana costs remain unchanged. The ten retained alternatives were reviewed with the rest of the roster. Effects now emphasize a practical choice between focused power, broad coverage, protection, control or mana support.

Examples:

- Ripplefin and Frost Fawn's alternative healing no longer covers all eight allies: it targets at most **three**, with lower per-target healing/regeneration.
- Gloom Imp, Veilhound and Lumenkit's alternatives deal less damage; Duskmoth and Mistotter's multi-hit/lifesteal combinations are reduced.
- Magmole and Frosthorn trade some of their first skill's offense/control for smaller defensive shields.
- Warflare, Grove Herald and Night Drummer's alternatives no longer carry the original oversized buff/damage packages for their low cost.
- Ashwing and Prismtail's narrow-line alternatives hit harder but stop at **three targets**, trading coverage/secondary effects for concentrated damage.
- Ember Wyrm and Blizzard Owl's alternatives provide stronger damage in a smaller area; their first moves retain wider coverage.
- Solara, Halo Dove and Rune Oracle's alternatives concentrate more recovery into fewer allies. Their first moves retain wider support or larger mana grants.
- Aether Maestro's second skill now offers substantial shields and attack speed; its first remains the attack/ability-power/mana option.
- Runebear's alternative protects three injured allies, while its first distributes smaller shields across the team. Sunlion's alternative emphasizes nearby damage and its own protection, while the first supports the whole formation.

Crossfire now selects the weakest enemy **and a distinct highest-threat enemy** when at least two are alive. Previously it could collapse to one victim if the weakest was also the highest threat. A lone enemy is still hit once. This fixes an observed source of underperformance for Rootfox, Glacielle and Veilhound.

Alternative and ultimate descriptions now derive directly from the operations used by combat, keeping displayed damage, targeting and durations synchronized. The title/menu identifies Balance D; no visual redesign was made.

## Verification and limits

- Verified the recovered Skills C ZIP against its recorded SHA-256 and CRC, then preserved it and worked on a separate extraction. All ten baseline suites passed before editing.
- Final `npm test`: **11 suites passed**, **91 named Node cases plus four standalone programs**, exit 0. Includes all existing save, multiplayer, reconnect, art, animation and legacy-skill checks, plus five new balance tests.
- Before/after cast audit: **2,016 normal casts and 672 ultimate casts per revision**, covering every spirit, three normal-skill star levels and six target/injury scenarios.
- The aggregate second-to-first diagnostic score range narrowed from **0.22–3.21** to **0.81–1.15**. All pairs fit the declared aggregate review band. This is a weighted screening model, not a win rate or a promise that every scenario is equal.
- Before/after full-battle audit: **896 battles per revision**. All complete with finite state; time-limit results are counted explicitly. All **448 first-skill battle comparisons** match the prior build exactly. Natural-start and charged-caster cases, with both side orders, are included.
- JavaScript syntax, local entrypoint references and complete ZIP integrity were checked. Actual HTTP and socket checks are part of `npm test`.
- **Manual acceptance remains pending:** browser layout/performance, two-device play and player-match balance. Prior browser security policy blocked local game navigation; no alternate browser route was used. Automated tests do not establish final competitive balance.

Read `BALANCE_REPORT.md` for the method, all 56 pair comparisons and exact changes. Raw evidence and reproducible scripts are included.

## Compatibility and upgrade

All existing V9 save/session/profile keys and schemas, saved choices, Renewal, Force/Guard, artwork, custom overrides, map rules, hosting files, launchers and runtime dependencies are preserved. The server and shared `rules.js` are byte-identical to Skills C. No network message format changes or deployment were made.

Upgrade the complete game and refresh all clients between matches. Mixed balance revisions can produce different combat outcomes. Restarting the in-memory server clears rooms, so avoid upgrading during a match. Keep the same browser profile/origin to access existing saves.
