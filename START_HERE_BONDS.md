# Aetherboard Arena — Version 10 / 1.0.1 · Bonds F

Extract the complete `aetherboard_v10_1_0_1_type_bonds.zip`. With **Node.js 22+**, run `npm start` in the extracted folder and open http://localhost:8080. No install/build step or new runtime dependency is required. Existing launchers and hosting configuration remain valid. Update both multiplayer clients and the server together, between matches.

Every element now has a distinct team synergy. **Three matching deployed spirits activate it; five upgrade it.** Counts snapshot at battle creation, include duplicates and exclude the bench. The existing percentage type-damage bonuses remain. Only Water triggers on battle opening.

| Element | Custom synergy | 3–4 spirits | 5+ spirits |
|---|---|---|---|
| Fire | Kindling: each Fire spirit's third successful basic hit burns its target | 8 damage/sec for 2 sec | 12 damage/sec for 2 sec |
| Water | Opening Tide: one team wave at 0.9 sec | 40 at 3; 60 at 4 | 80 at 5, +20 per extra Water, capped at 140 at 8 |
| Nature | Living Grove: every 5 sec, heal the most injured ally; requires a living Nature spirit | 6% of target's maximum HP | 9% |
| Electric | Overload: each Electric spirit's fourth successful basic hit arcs to other enemies | 2 enemies × 18 damage | 3 enemies × 24 damage |
| Ice | Frostguard: a mana cast shields the Ice caster and slows its nearest enemy; 6-sec cooldown | 6% max-HP shield; 1.5-sec slow | 9% shield; 2.5-sec slow |
| Shadow (dark) | Last Echo: after lethal damage, each Shadow spirit returns once with 40% max HP | Up to 3 sec | Up to 5 sec |
| Light | Dawn Ward: once per Light spirit, surviving a hit below 30% HP cleanses burn/slow/stun and grants a shield | 12% max-HP shield | 18% shield |
| Arcane | Resonance: each Arcane spirit's third successful mana cast gives mana to two other allies with the lowest mana percentage | 8 mana each | 12 mana each |

Nature pulses once per team, not once per Nature spirit, and excludes temporary echoes. Other personal triggers apply only to spirits of that element. Electric excludes the original target. Fixed bond damage does not gain caster, item, crit, type-bonus or weather multipliers; normal relevant defenses still apply. Fire uses the existing burn behavior. Shield values refresh rather than stack. No new mana cost or ultimate reset.

**Last Echo:** existing revive items trigger first. The echo is vulnerable and can die early. Healing cannot extend its timer. At expiry it falls permanently for that battle, bypassing another revival. Battle-end cleanup also defeats any active echoes before survivor/Hardcore casualty reports. In normal modes this is a battle defeat, not roster deletion; Hardcore applies its existing permanent-death/Grave Idol rules. The next battle starts with fresh counters.

Type panels explain the triggers and tiers. Returning Shadow spirits have a violet outline and countdown, visible with reduced motion. Each synergy has its own pixel effect. Visit http://localhost:8080/skills-gallery.html for **Type bond · 3 / 5** previews alongside basic attacks, skills and ultimates. These are effect samples, not live gameplay recordings.

Run `npm test` for all 13 suites, or `npm run test:bonds` for the 12 new cases. The full suite passed: **109 named cases plus four standalone rules/server programs**. Live browser playtesting remains unverified; new synergy balance has not been measured through win-rate testing.

See `CHANGELOG_BONDS_F.md` and `AETHERBOARD_HANDOFF.md` for details and continuity.
