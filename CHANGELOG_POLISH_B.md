# Visual polish B — 11 September 2026

Based on the complete `aetherboard_v10_1_0_1_animated.zip` (animation revision A). Release numbering stays Version 10 / 1.0.1.

## Requested changes

- **Pixelated damage and battle text:** original 5×7 lettering draws damage, critical hits, healing, shield amounts, mana, knockouts and status messages with square cells. Numeric values and accessible text remain exact. Popup frames use stepped movement, retain their elapsed age between board redraws and respect reduced motion. Damage calculation, aggregation and expiry logic are unchanged.
- **Square commander icons:** Freeze and area-attack budget symbols use equal 32×32 frames. The broad nested-span layout selector from the first screenshot now targets only the explanatory paragraph. Animation sheets and still fallbacks keep their intended proportions.
- **Visible spirit typing:** every spirit has a named element badge and matching icon on allied/enemy planning pieces, combat pieces, the bench and enemy scouting cards. Element and role appear in tooltips/accessibility labels; existing shop and inspection type information remains. Board sprite frames use a square aspect ratio, with space reserved for badges and health/mana bars.
- **Coherent biomes:** secondary hazards and weather are limited to the arena's environment. Frozen Pass cannot generate lava, and lava is exclusive to Ember Foundry. Map rotation, seed sequence, chapter timing, obstacle cells, node positions and total occupied terrain cells are preserved. The correction affects actual shared terrain generation, not just its visual texture.
- **Opening title screen:** the supplied landscape is reused unchanged as the full-screen background, with the Aetherboard Arena title and animated motes. Settings and Changelog sit at the top left. Play leads to the existing mode-selection screen without creating a new run. The menu has a return-to-title button. Keyboard activation and existing online invite/reconnect paths are covered by regression checks.
- **Settings:** working music and sound toggles use the existing audio system. New runs retain those choices, which persist with the existing save once a run is saved. The title screen does not create a placeholder save. Reduced motion continues to follow the device/browser preference.

## Biome generation

| Arena | Allowed hazard patches | Allowed weather |
|---|---|---|
| Ember Foundry | Lava | Clear, Night, Solar, Arcane |
| Verdant Chasm | Brush, Current | Clear, Night, Rain, Arcane |
| Frozen Pass | Ice | Clear, Night, Blizzard |
| Storm Coast | Current, Brush | Clear, Night, Rain, Arcane |
| Moonlit Ruins | Brush, Current | Night, Arcane |
| Sky Bastion | Current | Clear, Night, Arcane |

The featured hazard remains unchanged. The original secondary shuffle and placement draws are still consumed, preserving obstacle/node geometry for existing seeds. A V9 Frozen Pass fixture with a lava patch now regenerates that patch as ice; its roster, resources, formations, items, seed and exhausted command charges are retained.

## Preservation and verification

All 388 existing PNG assets remain byte-identical. Server, launchers, ports, Render/Docker configuration, V9 save keys/schema, online protocol and animation source remain intact. Only `arenaForRound` changes in the shared rules; the verified old rules fixture proves all code outside that function is identical.

The prior 261-function preservation manifest is retained. Eight explicitly documented UI/settings-related exceptions have before/after hashes in `tests/fixtures/v10-polish-approved-functions.json`; the other 253 protected functions retain their original hashes. The source diff records additional rendering/entrypoint edits that were already outside that manifest. The old V9 save fixture and original hash fixtures are preserved.

All eight `npm test` suites pass (72 named Node cases plus the standalone rules, server and commander programs). Focused checks exercise the shipped UI functions in a modeled DOM; they are not browser layout tests. They cover exact popup text/age, all 56 element badges, title Play/Back/keyboard behavior, real audio toggles, new-run audio inheritance, normal versus invite/reconnect entry, and 1,000 biome/seed comparisons against the original generator. HTTP tests serve all existing PNGs and the new CSS/JS from the actual Node server.

Earlier development test failures were an incomplete DOM stub for the new splash, the old save test expecting lava in Frozen Pass, and an animation stub lacking the icon catalog now needed by type badges. These test assumptions were updated narrowly; the final full suite passes. The old map fixture was not rewritten.

## Remaining visual acceptance

Browser navigation remains blocked by this session's browser security policy. No current browser screenshot, mobile visual pass or completed live playtest is claimed. Check on a supported browser:

1. Launch at desktop, phone portrait and phone landscape sizes. Confirm the opening title/Play and top-left controls fit; Play exposes every existing mode and Continue when applicable.
2. Toggle both audio options, start a run, reload its save and confirm the choices remain effective.
3. Confirm both commander budget icons animate in equal square frames, including still/custom fallbacks.
4. Inspect type badge readability, health bars and moving click targets on busy boards, especially mobile widths.
5. Observe damage/healing/crit/shield/mana/status lettering in live combat, including reduced motion.
6. Play and reconnect on two devices running this same package. Confirm mirrored maps, shared terrain and command limits.

No live hosting change was performed. The previously proposed Local Duel recovery milestone remains separate from this approved visual work.
