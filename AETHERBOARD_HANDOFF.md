# Aetherboard Arena — current development handoff

Updated 21 December 2026, Toronto. Creative lead: the user.

## Current source: Version 10 / 1.0.1 · Hosting G

Use the complete **`aetherboard_v10_1_0_1_github_hosting.zip`**. Read `START_HERE_GITHUB.md`. Local launch remains `npm start`, Node.js 22+; the new CI/Render configuration selects Node 24. Actual verification used Node 24.24.0 / npm 11.21.3.

Recovered current source: Bonds F archive, 622 files, SHA-256 `5f7460fa697cbdade2a20bf0e700e256ad2ba630d6625980a56ca20b21bff01d`. Archive integrity passed. Refreshed saved-file search found no later Aetherboard source. Work used a separate extraction. The handoff was recovered at version 6 under its current returned Library identity.

### User request and implementation

User asked to make the game work on GitHub and make sure hosting works. Added Pages build/deployment workflow, pull-request test workflow, public hosting config/endpoint helper, optional `AETHERBOARD_SERVER_URL` repository variable, static output builder and a live-host verification command. Pages artifact contains public assets only; local modes work with no backend. Online rooms require the included Node server, deployable from the same repository as a Render Web Service. Render can serve the full game at one address, which is the recommended full-feature route. GitHub Pages can alternatively connect to that server.

All URLs remain relative for repository-prefix delivery. Invite links keep the current project path and use the shared configured endpoint. Secure pages reject insecure socket configuration. Unconfigured static pages show an explicit missing-host message rather than attempting a nonexistent socket. Root branch-publishing launcher preserves query/hash. Main Settings shows hosting availability. No session/save format or connection/reconnect protocol change.

### Preservation and checks

Server code, shared rules, skill catalog/engine, type bonds, all 388 public PNGs, gameplay and V9 save keys are unchanged. Dockerfile and both launchers are unchanged. Render's only changed line uses `npm ci --omit=dev`; new `.node-version` selects Node 24. Generated `_site` is ignored. Protected function proof adds two explicit hosting exceptions, with prior chains retained; file preservation tests account for only the exact approved install-command/ignore-list changes.

The full test suite passed, including real HTTP, multiplayer room/queue and reconnect checks; new hosting tests exercise repository-subpath delivery, every public asset, backend configuration validation, invite preservation, no-backend behavior without save writes, separate-origin actual client connection, and production health/static files. Final targeted hosting check additionally exercises `check-host` against real local services. Evidence: `docs/hosting-g/tests.txt`, `hosting-tests.txt`, `install.txt`, `source-comparison.json`.

**No public deployment or live browser acceptance is claimed.** No Aetherboard GitHub repository URL or hosting account was supplied/connected, so GitHub Actions and Render platform execution remain pending. User has a complete upload-ready package and step-by-step instructions. Next concrete step is to upload to the user's Aetherboard repository, select GitHub Actions for Pages and/or connect Render, then run the included checker against the assigned public URLs and playtest on two devices. Do not guess a repository or reuse an unrelated Etude/Kartesia repository.

Browser saves are origin-scoped and do not migrate automatically between localhost, Pages and Render. Rooms are in process memory; restart/sleep/redeploy loses rooms. One backend instance is required. Deploy between matches and keep clients/server on one release. Existing type-bond and visual tuning limitations remain documented below.

---

## Historical handoff — Bonds F and earlier

# Aetherboard Arena — current development handoff

Updated 17 October 2026, Toronto (18 October UTC). Creative lead: the user.

## Current source: Version 10 / 1.0.1 · Bonds F

Use **`aetherboard_v10_1_0_1_type_bonds.zip`**, a complete release. Read `START_HERE_BONDS.md`. Node.js 22+, `npm start`, http://localhost:8080. No new runtime dependency or deployment. Update both online clients and the server together between matches.

Baseline: complete Elemental E archive, 610 files, SHA-256 `34636be407fb68fbaa4bb4fba332ce146d30ba21caafdda198079771bb1a5f71`. Refreshed source search found E as latest; retained local ZIP hash matched. Work used a new extraction. Historical source archives remain recoverable.

### Approved request and implementation

The user requested a custom synergy for every type, explicitly not all opening waves, and dark characters returning temporarily after death. The game's actual eight elements remain Fire, Water, Nature, Electric, Ice, Shadow, Light and Arcane. No types or outside-game concepts were imported.

New `public/type-bonds.js` owns the 3-/5-deployed tier descriptions, battle-local counts/counters and seven new mechanics. Fire: third-hit burn; Nature: one team heal every five seconds while a Nature spirit lives; Electric: fourth-hit arcs; Ice: shield/slow on cast with six-second cooldown; Shadow: once-per-spirit timed Last Echo; Light: once-per-spirit nonlethal low-health ward/cleanse; Arcane: mana to two allies after every third cast. Water's E opening wave is unchanged. Personal triggers apply to that element's members; Nature can heal another element and Arcane can feed another element. Details/numbers: `START_HERE_BONDS.md` and in-game panels.

Shadow returns at 40% maximum HP for 3/5 seconds after any native item revival is spent. It remains vulnerable; healing cannot extend the timer; ultimate/cast counters are preserved. Expiry bypasses revival. Finish-battle cleanup defeats surviving echoes before survivor and Hardcore reports, preserving normal-mode vs Hardcore/Grave Idol consequences. Next combat rebuilds all transient state. Eligibility counts snapshot deployed living units, duplicates included, bench excluded; casualties do not lower the tier.

Eight new animation patterns include distinct trigger effects and echo dissolution. Echo has a persistent violet treatment and countdown, including reduced motion. Gallery now supports per-element bond samples. Existing art, custom overrides, title/menu, map rules and E elemental attacks remain.

### Preservation and verification

`server.js`, `public/rules.js`, skill catalog, all 388 existing public PNGs, save format, protocol, hosting and launchers are unchanged. Bond fields are confined to combat objects. Original protected-function exceptions chain through F for eight approved integration/UI functions. Cast adapter and combat markup (outside that original protected set) also changed.

`npm test`: all 13 suites passed, 109 named cases plus four standalone programs. New `npm run test:bonds` has 12 cases covering every tier/trigger, Shadow edge cases, Hardcore cleanup, deterministic replays and effects. Existing socket/reconnect and HTTP tests passed. Evidence in `docs/bonds-f/tests.txt`, `bond-tests.txt`, `source-comparison.json`, and native preview GIF/SVG. Native render frames were inspected; **live browser playtesting remains unverified**. Preview is illustrative shipped-renderer output, not captured gameplay. New synergy numbers are an initial balance pass; no win-rate validation claimed.

Next useful increment: real-device review of mixed formations and effect density, plus 3-/5-type balance and Shadow Hardcore outcomes. No broader creative milestone is presumed approved.

---

## Historical handoff — Elemental E and earlier

# Aetherboard Arena — current development handoff

Updated 17 October 2026. Creative lead: the user.

## Current source: Version 10 / 1.0.1 · Elemental E

Use the complete **`aetherboard_v10_1_0_1_elemental.zip`**. Read `START_HERE_ELEMENTAL.md` first. Extract, run `npm start` with Node.js 22+, open http://localhost:8080. No new runtime dependency, deployment or hosting change. Update multiplayer clients/server together between matches.

Baseline recovered from `aetherboard_v10_1_0_1_balanced.zip`, 599 files, SHA-256 `2edb3b92e734a9378225fa886c0eed118e674a609e2070b35627ca7d988ad8e6`. Library search found no later source. Original ZIP remains recoverable. This follows the user's request for unique elemental attacks and a stronger opening wave with more Water spirits.

### Implemented in E

- All eight elemental basic-attack shapes, role accents and elemental detail on offensive mana skills. Existing 44 skill/ultimate families retained, with two new renderer patterns (basic elemental strike and opening tide). Water crests replace the old stripe effects.
- Once-per-battle Opening Tide for either team at 3+ deployed living Water spirits: 40/60/80/100/120/140 pre-defense damage at 3/4/5/6/7/8, hitting living opponents at 900 simulation milliseconds. Five or more produce a second crest. No mana, cast, crit, heal, slow or stun. Armor/reduction/shields apply. No caster multipliers or brush dodge.
- Eligibility snapshots deployed units (duplicates count, bench does not); launched waves survive source deaths. Both sides' due target lists snapshot before damage. Revival does not retrigger. Replays rebuild transient state deterministically.
- Water UI descriptions and effect gallery updated. All Balance D skill and ultimate coefficients retained exactly.

### Verification and limits

`npm test` passed all 12 suites (97 named cases plus four standalone programs). The six new cases cover thresholds/counting, one-shot/timing/defenses, bilateral launches/source death/new-battle reset, deterministic replays and render geometry/RNG. Final narrow rerun after UI/gallery polish passed 18/18. Real existing HTTP and reconnect/WebSocket tests passed. Native renderer generated GIFs and inspected frames; **live browser playtesting remains unverified**. Do not treat native SVG previews as browser screenshots or measured frame-rate acceptance.

`server.js`, `public/rules.js`, skill catalog, hosting, launchers and all 388 public PNGs are unchanged. V9 saves, custom-asset overrides and protocol remain as in D. Four original function edits are checked against a new approved E hash fixture chained to prior fixtures. Evidence: `docs/elemental-e/tests.txt`, `final-targeted-tests.txt`, `source-comparison.json`, GIFs. `npm run test:elemental` runs the new regression cases. `tools/preview_elemental.mjs` reproduces native frames with optional Sharp; Pillow assembled GIFs.

New Water synergy is an initial conservative balance pass; no win-rate study or live browser acceptance is claimed. Next increment: live-device review of attack density, 3-/5-Water balance, both team directions and reduced motion. No unrelated milestone is implicitly approved.

---

## Historical handoff — Balance D and earlier

# Aetherboard Arena — current development handoff

Updated 14 September 2026. Creative lead: the user.

## Current source: Version 10 / 1.0.1 · Balance D

Use the complete **`aetherboard_v10_1_0_1_balanced.zip`**. This increment implements the user's request to nerf Ascendance and balance the two swappable mana skills. It continues Skills & awakenings C; no systems were rebuilt.

Recovered baseline: `aetherboard_v10_1_0_1_skills_awakenings.zip`, **580 files**, SHA-256 `09e30868f8f982765de18dc0baf0b9b99d613fea7235f708f124653e04ef2128`. CRC and hash passed. The source search found no newer Aetherboard archive. The archive and a separate extraction remain unchanged. The loose handoff at version 3 matched the packaged handoff. No personal saves or other local/deployed source edits were supplied.

Launch with Node.js **22+**: extract the complete ZIP, run `npm start`, open `http://localhost:8080`. No build step, new runtime dependency, hosting change or deployment. Read `START_HERE_BALANCED.md` first.

### Current balance decisions

- All eight Ascendance ultimates have reduced direct damage, with reductions to their healing, shields, burn, crowd control, lifesteal or refund as applicable. Heavenstorm hits at most five enemies instead of eight and loses more damage per jump. Exact before/after values are in `CHANGELOG_BALANCE_D.md`.
- Names, animations, mana costs, cast locks and the first-full-mana/once-per-battle activation rule remain intact. A revived spirit cannot gain another ultimate. Renewal and the two original awakenings remain unchanged.
- All **56 skill pairs** were reviewed. **46 alternatives** were mechanically retuned; ten were retained after review. Original first-skill operations remain the stable baseline. The choices differ in focused burst, area coverage, protection, healing, control or mana support.
- Cheap alternatives lost excess area healing/damage/support. Weak high-cost alternatives gained appropriate potency or focused support. A first skill and its alternative deliberately differ by target pattern and team composition; they are not identical in every situation.
- Crossfire now targets the weakest enemy and a distinct highest-threat other enemy when two are alive. It still hits a lone enemy once. This fixes unintended one-target casts when the weakest enemy was also the strongest.
- Alternative and ultimate descriptions are generated from their actual operation data. The title-screen Changelog and cache revisions identify Balance D. All previous art, typing badges, title/menu flow and biome corrections remain intact.

Implementation is confined to the shared skill catalog, the Crossfire selector in the skill engine, entrypoint/gallery version labels and documentation/tests. `server.js`, `public/rules.js`, existing effect-rendering code, all **388 public PNG assets**, hosting files and launchers remain byte-identical to Skills C. All pre-existing preservation fixtures are retained; no additional protected client-function exception was required.

### Saves, multiplayer and upgrade

V9 save/session/profile namespaces and schemas are unchanged. Saved primary/alternate choices and all four awakening IDs remain valid, and use the new balance coefficients when loaded. No save migration, respec or protocol change was introduced. Custom-asset overrides keep their existing priority.

Use the same browser profile and exact address/origin for existing saves. Transfer personal custom assets/override edits from the user's own copy when upgrading. Upgrade the complete client/server package and refresh every client between matches; mixed balance revisions can produce different combat even though the message format is unchanged. The existing in-memory server still clears active rooms on restart. No deployment performed.

### Actual verification

- Recovered baseline: all **10** existing suites passed before editing.
- Final `npm test`: **11 suites**, **91 named Node test cases plus four standalone programs**, all pass, exit 0. This includes existing save, Local Duel, online/reconnect, HTTP, art, animation, first-skill parity and awakening behavior tests, plus five new balance tests.
- Before/after cast screen: **2,016 normal casts and 672 ultimate casts per revision**. Covers all 56 spirits, one/two/three-star normal skills and six target/injury conditions. Aggregate second-to-first diagnostic ratios narrow from 0.22–3.21 to 0.81–1.15. This weighted estimate is a screening tool, not a win rate or proof of competitive balance.
- Full simulation: **896 battles before and 896 after** with four/eight-unit rosters, both side orders, natural starts and charged-caster stress cases. All end with finite state. The updated run includes 110 time-limit results; 94 observed spirits never cast before their battle ended. All 448 first-skill comparisons match the prior version exactly. Raw outcomes retain these limitations.
- JavaScript syntax, local asset references and ZIP integrity checked. Environment: Node v24.19.0, npm 11.9.0. Evidence in `docs/balance-d/`; previous evidence remains historical.
- **Browser acceptance remains pending.** Prior security policy blocked local game navigation. No alternate browser route was attempted. No new browser layout, mobile, two-device manual or player-match balance pass is claimed.

Reproduce with `npm test`, `node tools/balance-probe.mjs` and `node tools/balance-battles.mjs`. `BALANCE_REPORT.md` documents scoring limits and every reviewed pair; `SKILL_CATALOG.md` contains current effects. The shipped tools support a separately extracted baseline through `AETHERBOARD_SOURCE_ROOT`.

### Next step

Playtest several normal and Hardcore rounds with the new choices, including healing-heavy teams, clustered/spread opponents and equipment that affects mana. Confirm the narrower ultimate impact still feels worthwhile alongside Force, Guard and Renewal. Refine from the creative lead's feedback; no new creative milestone or unrelated game requirement is presumed approved.

---

## Preserved history: Skills & awakenings C and earlier work

The current source, balance values and verification above take precedence over the historical sections below.

# Aetherboard Arena — current development handoff

Updated 13 September 2026. Creative lead: the user.

## Current source: Version 10 / 1.0.1 · Skills & awakenings C

Use the complete **`aetherboard_v10_1_0_1_skills_awakenings.zip`**. This increment implements the latest approved request: a third healing awakening, two selectable mana skills for every spirit, varied mana-skill effects and a fourth awakening granting a once-per-battle ultimate. Previous artwork, screenshot fixes, title/menu flow and biome corrections remain in place.

Baseline: recovered complete `aetherboard_v10_1_0_1_polished.zip`, **558 files**, CRC passed, SHA-256 `d6d530745175c0ca054053a8137b694eb674dc40926b7a9e010a7e9ea20d1bba`. No newer approved source appeared in the search. The archive and its extraction were kept unchanged; this release was developed in a separate working copy. No user save, live deployment or additional local edits were supplied.

Launch: Node.js **22+**, extract all files, `npm start`, open `http://localhost:8080`. No build step or new runtime dependency. Existing Docker/Render/launcher configuration remains unchanged. No deployment performed. Read `START_HERE_SKILLS.md` first.

### Approved behavior and implementation

- Select an owned board/bench spirit during unlocked planning; choose one of two skill cards. All 56 original skills remain default and resolve through the unchanged legacy function. All 56 alternatives have individual names, using 30 shared behavior recipes. Original full-mana costs remain in use.
- At two stars, choose one permanent awakening from the existing Force/Guard plus **Renewal** and **Ascendance**. Existing permanent choices remain unchanged; no respec was added.
- Renewal heals the two lowest-HP-percentage living allies for 8% of each recipient's maximum HP after a successful mana cast. The caster is eligible. This fixed heal does not revive or scale with healer potency.
- Ascendance replaces the first full-mana cast each battle with the spirit's elemental ultimate. Later casts use the equipped normal skill. Each spirit gets at most one ultimate per battle, including after revival; a new combat unit resets usage.
- Eight elemental ultimates and 35 ordinary effect families plus Renewal use a square-cell SVG renderer and the existing pixel-font banner. Simulation time drives effects; animation consumes no RNG. Reduced motion disables the new overlay while combat continues normally.
- AI can use the added choices. Exact roster pairs, effects and costs are in `SKILL_CATALOG.md`. New balance values remain subject to the creative lead's playtest feedback.

Modules: `public/skill-catalog.js` defines shared metadata/normalization; `skill-engine.js` resolves new casts through existing combat helpers; `skill-effects.js` draws effects; `skills-theme.css` styles cards/awakening marks. `index.html` integrates selection, persistence, combat dispatch and rendering. `skills-gallery.html` is an isolated renderer preview with sample targets.

### Preservation and required coordinated upgrade

V9 save keys/schema stay unchanged. Primary skill choice is omitted from saved units; alternatives add optional `skillChoice: "alternate"`. The existing awakening field supports the two new IDs at two/three stars. Battle-only `ultimateUsed` is stripped from saved/submitted formations. Local Duel, private online saves, reconnect formations and Hardcore graveyard records carry the new choices.

The server imports the catalog and changes only `sanitizeUnit`, `sanitizeSnapshot` and `applyHardcoreCasualties`. All other server text, message envelopes, reconnect flow and commander protocol remain unchanged, verified against the preserved baseline. The server intentionally clears its submitted formation during unlocked next-round planning; the client recovers its own loadout from the existing private save.

Upgrade the complete server and client together and refresh every device between matches. An old server can discard new loadout values; mixed clients can simulate different results. Restarting the in-memory service clears rooms, as before. Keep the same browser profile/origin for saves and transfer personal custom assets/override edits before upgrading.

All **388 existing public PNG assets**, custom-asset priority, shared rules/map generation, hosting configuration and launch procedures remain unchanged from polish B. Original preservation fixtures remain intact. Twelve named protected client functions changed from polish B; cumulative documented exceptions are 19 of 261, leaving 242 with original V10 hashes.

### Actual checks and limits

- Baseline: all eight existing suites passed before edits.
- Final `npm test`: **10 suites passed**, **86 named Node test cases plus four standalone programs**, exit 0. This includes all 56 legacy skill parity comparisons, 56 alternatives, eight ultimates, exact healing, failed casts, revival/reset, merge/save/Local Duel normalization, deterministic replay, real HTTP assets and actual WebSocket reconnection/loadout replay.
- JavaScript syntax checks and local asset-reference checks passed. Native SVG/PNG frames for all 44 effect families were generated and visually inspected, with an animated ultimate contact sheet included.
- Node v24.19.0 and npm 11.9.0. Raw evidence: `docs/skills-c/`. Historical test reports remain separate.
- **Browser acceptance pending.** Prior browser security policy rejected local game navigation. No alternate browser route was used in this increment. Modeled DOM tests/native asset previews are not a browser layout or performance pass. Complete browser matches, mobile use, two-device manual reconnect and balance need acceptance testing.

### Next step

Use the five-item manual acceptance list in `CHANGELOG_SKILLS_C.md`, then adjust balance/animation readability from the user's feedback. The earlier proposed Local Duel recovery investigation remains a separate proposal; no unrelated game requirements or later creative milestone were imported.

---

## Preserved history: Visual polish B and earlier inspection

The sections below record earlier work. The current source and testing status above take precedence.

# Aetherboard Arena — current development handoff

Updated 11 September 2026. Creative lead: the user.

## Current source: Version 10 / 1.0.1 · Visual polish B

Use the complete **`aetherboard_v10_1_0_1_polished.zip`**. It implements the user's screenshot follow-up: pixel combat numbers/status text, equal square commander icons, visible spirit element badges, coherent terrain/weather per biome, and the supplied landscape as the initial Aetherboard Arena title screen. Settings and Changelog are top left; Play opens the existing mode menu. Audio choices carry into new runs. Existing online invites/reconnects keep their entry flow.

Recovered baseline: complete `aetherboard_v10_1_0_1_animated.zip`, SHA-256 `a59483b9312c21bd5c2f1cf5e44cd14c33968e29ee006ffd49a88470700fdfe6`. It was extracted separately and kept unchanged. No newer local/deployed edits or personal save were supplied. The four user screenshots were inspected directly; the commander icon distortion came from a broad nested-span CSS selector.

Launch with Node 22+: extract everything, run `npm start`, then open `http://localhost:8080`. No build step or new runtime dependencies. Existing Render/Docker/server/launcher files remain unchanged. No deployment performed. Read `START_HERE_POLISHED.md` for upgrade instructions and `CHANGELOG_POLISH_B.md` for the exact scope.

### Preservation and intentional exception

- All original static and animated artwork is retained unchanged: 388 PNGs. Custom asset overrides still take priority.
- V9 save/profile/session namespaces and schema, roster/economy/combat calculations, multiplayer/reconnect messages and hosting configuration are preserved.
- **Approved exception:** shared `arenaForRound` now selects only biome-compatible hazards and weather. Frozen Pass uses ice; lava is exclusive to Ember Foundry. The original draw count, map rotation, blocked geometry, node positions and total occupied terrain cells remain stable. This intentionally corrects regenerated old maps too, without changing their saved formations/resources/seed.
- Deploy shared rules and client together, and refresh all clients between matches; mixed revisions can disagree on terrain effects. Restart the in-memory server between matches.
- Keep the original preservation fixtures. Eight named presentation/settings exceptions are recorded separately; the other 253 protected client functions retain their original hashes. The complete baseline rules fixture verifies that all shared code outside the arena generator is unchanged.

### Actual checks

`npm test` exited 0: all **eight** suites pass — rules, server, commander/reconnect, client, HTTP, pixel art, animation and polish. There are 72 named Node test cases plus three standalone rule/server/commander programs. The 1,000 original arena invariant checks and 1,000 before/after biome comparisons pass. All 56 spirits expose their type. New CSS/JS and all existing PNGs are served intact by the actual server. JavaScript syntax checks pass. Environment: Node v24.19.0, npm 11.9.0.

Evidence is in `docs/visual-polish/`: final test output, source comparison, product diff and syntax/markup check. Existing evidence is retained as history.

**Browser acceptance remains pending:** this session's browser security policy blocked local navigation. No browser screenshot, visual layout pass, full match or two-device playtest is claimed. The new UI tests execute the shipped functions in a modeled DOM; CSS/asset/source checks do not substitute for live browser verification.

### Next step

Run the six-item manual visual/playability checklist in `CHANGELOG_POLISH_B.md`, focusing on phone type-label readability, opening-screen fit, popup clarity and online play/reconnect with matching revisions. Address reproduced failures. The former Local Duel recovery proposal remains unapproved and separate. Keep Aetherboard distinct from Season Shift and Veyrune.

The following revision-A and inspection notes are preserved history; the update above defines the current baseline and approved biome exception.

---

# Aetherboard Arena — current development handoff

Updated 11 September 2026. Creative lead: the user.

## Current deliverable

**Version 10 / 1.0.1, animation revision A** is the current source in `aetherboard_v10_1_0_1_animated.zip`. The approved full-game 16-bit art/animation task is implemented. Use `START_HERE_ANIMATED.md` for launch instructions and `CHANGELOG_ANIMATION_A.md` for the exact scope.

This increment was made from the recovered complete `Sono/aetherboard_v10_1_0_1_work_baseline.zip`. That original archive is preserved. The current search found no later source archive before this update. No personal local edits, live deployment or user save was supplied.

- 56 animated spirits, 83 animated icons (including all 22 items), 16 effect sheets, seven terrain overlays, title panorama and animated menus/UI. The original 141 PNGs are retained unchanged.
- Gameplay and shared rules, V9 saves, multiplayer/reconnect protocol, custom asset priority, dependencies and hosting/launch configuration are preserved. 261 original client functions have explicit preservation checks.
- `npm start` uses Node 22+ and serves `http://localhost:8080`. `http://localhost:8080/art-gallery.html` is the included review gallery. No build/install step is required for runtime assets.
- All seven Node test suites pass. HTTP tests compare the bytes of every new asset. Atlas, state immutability, timing, reduced motion, fallback and markup tests pass. Evidence: `docs/art-animation/tests-final.txt`, `frame-validation.json`, `source-comparison.json` and `syntax-and-markup.json`.
- **Browser acceptance remains pending:** the browser security policy denied this session's localhost/local-file navigation. No browser screenshots or live visual QA are claimed. Existing browser evidence below predates this increment. Legacy optional browser scripts have not been validated with the animation layer.

## Next step and boundaries

The next concrete step is the manual visual/playability matrix in `CHANGELOG_ANIMATION_A.md`, especially mobile fit, moving target hit areas, and two-device play/reconnect. Fix only reproduced problems. The prior proposed Local Duel recovery milestone remains unapproved; do not infer new game design work from that proposal.

Keep this project separate from Season Shift and Veyrune. Retain the user's original SNES-inspired fantasy direction. Assets are original Aetherboard geometry plus one built-in generated title panorama; no Nintendo sprites, logos or characters are bundled. Animation effects reuse elemental/role families, and ordinary text remains readable system typography.

The following is the preserved **8 September baseline inspection**, retained as history. Its implementation statements should be read with the update above.

---

# Aetherboard Arena — development handoff

Inspection date: 8 September 2026. Creative lead: the user. Current game release: **1.0.1 / Version 10**. This handoff establishes the Work baseline; it does not introduce a gameplay release.

## Baseline and provenance

Use the complete `Sono/aetherboard_v10_1_0_1.zip` as the recoverable baseline. It has **269 files**, passes ZIP CRC validation, and contains the client, server, shared rules, launchers, hosting files, tests, artwork and historical evidence. SHA-256:

`8a5fb84960d597718db1472fab0dc36bd3185853ec0382883d02903db5d8b33d`

The full Sono inventory and a title search across the available files found no newer Aetherboard archive. The separate `UPGRADE_1_0_1.md` and `TESTING_1_0_1.md` exactly match the copies inside this ZIP. No Git repository history, remote URL, newer unuploaded PC changes, live deployment configuration, or personal save was available for inspection. Additional changes on the user's computer or host remain unverified.

| Candidate | Classification and decision |
|---|---|
| `aetherboard_v10_1_0_1.zip` | Selected complete project; package and lockfile both 1.0.1; Version 10 art already integrated. |
| `aetherboard_v9_0_1_compatibility.zip` | Complete 72-file predecessor, inspected for comparison. SHA-256 `95304aa48fe2b91a13ac05f2d0859c3b96097a76dc13a7877f20a603f66081e3`. |
| `aetherboard_auto_chess_v9_arena.zip` | Complete 29-file original V9 project, package 9.0.0. SHA-256 `4e008b2fca046638c2ea1e7b3cf2d44750a9789f842f902efafb21eda78962ac`. |
| `CLIENT_FIXES_V9_0_1.patch` | Client-only patch for V9; not a runnable project. Its fixes are already included. |
| `V10_CLIENT_ART.patch` inside the selected ZIP | Client integration diff; also requires the bundled art files. Already applied in the full Version 10 source. |
| Loose Sono README, server and package files | Mixed older exports; do not assemble a baseline from them. The loose README still describes V9, and the loose server predates the selected archive. |

Version labels are intentionally non-monotonic: **9.0.1 → 1.0.1** implements the user's requested release numbering. Do not choose an older archive merely because its semantic version sorts higher.

Comparison with v9.0.1: **63 files unchanged, 9 changed, 197 added, none removed**. The changed files are the client entrypoint, package metadata, README/upload guide, and four test scripts. Server, shared rules, launchers, Docker/Render configuration and ignore files are byte-identical. See `docs/work-2026-09-08/source-comparison.json` and `baseline-sha256.json`.

## Architecture, dependencies and launch

| Component | Actual implementation |
|---|---|
| Client | Plain HTML/CSS/JavaScript in `public/index.html`; a large inline script owns drafts, shop/economy, formations, battle simulation, UI, audio, saves and online handling. No Godot or framework build. |
| Shared rules | `public/rules.js` exposes `AetherRules` in the browser and is imported by the server. Owns roster, weaknesses, seeded arenas/bans and commander normalization. |
| Art | `public/pixel-art.js`, `public/pixel-theme.css`, `public/assets/pixel/manifest.json`, and 141 ready-to-use PNGs. Optional authoring source: `tools/build_pixel_art.py`. |
| Server | `server.js`, Node ES modules, built-in HTTP and a custom WebSocket transport. In-memory rooms/queues, matchmaking, seats, formations, commands and battle-result handling. |
| Combat authority | A designated participating client calculates combat. Server ownership/formation/command checks do not constitute full server-authoritative combat or economy. |
| Dependencies | Node **>=22**; zero third-party npm runtime dependencies. No asset compilation needed to play. Optional art rebuild needs Python, Pillow and Node. Optional browser harnesses need Python Playwright and Chromium. |
| Repository state | Archive source, without a supplied `.git` history, AGENTS.md, or `.openai/hosting.json`. No host migration is required for this handoff. |

Extract the **entire** source ZIP into a separate folder. From the folder containing `package.json` and `server.js`:

```sh
npm test
npm start
```

Open `http://localhost:8080`; keep the terminal running. `npm run dev` starts `node --watch server.js`. Windows: `START_AETHERBOARD.bat`. Shell: `sh start-aetherboard.sh`. There is no separate compile/build command: `public/` plus the Node server is the runnable project.

| Existing deployment contract | Value retained |
|---|---|
| Binding | `HOST` defaults to `0.0.0.0`; `PORT` defaults to `8080`. |
| Routes | `/health` JSON, `/socket` WebSocket, static files under `public/`. |
| Manual Node host | Build `npm install --omit=dev`; start `npm start`; health `/health`. |
| Dockerfile | `node:22-alpine`, port 8080, `npm start`. Container build not rerun here. |
| render.yaml | Existing service `aetherboard-v9-online`, Node runtime, Ohio/free setting, auto-deploy enabled. This is the checked-in configuration, not a verification of current provider availability. |
| Existing Cloudflare tunnel | Forward to `http://localhost:8080`; original command `.\cloudflared.exe tunnel --url http://localhost:8080`. Executable/credentials remain external. No tunnel was accessed or changed. |

## System inventory

“Implemented” describes source presence and the stated checks, not exhaustive playtesting.

| Status | Systems and evidence |
|---|---|
| Implemented | Solo 25-round Expedition, Endless, Hardcore; same-device Standard/Hardcore Local Duel; separate Standard/Hardcore public queues; private Duel and Standard 2–4 player Party. Node protocol tests pass; all modes have not been manually played through here. |
| Implemented | 56 spirits; Fire, Water, Nature, Electric, Ice, Shadow, Light, Arcane. Seven roles: Vanguard, Ranger, Mystic, Striker, Assassin, Healer, Buffer. Three-pick refreshed starter draft, shops/rerolls/lock, gold/XP, eight deployed units and twelve bench slots. |
| Implemented | 8-column × 6-row board; six seeded, mirrored arena themes in three-round chapters; obstacles, hazards, nodes and weather. Shared-rule tests cover 1,000 generated arenas. |
| Implemented | Type bonds/weaknesses, mana abilities, merging, two awakening choices (`force`, `guard`), 22 items, 10 Blessings, strongest-bonus rules, Hardcore casualties/two automatic bans/Grave Idol/Black Market pass. These are the current rules; a separate concept's nine classes or three-choice talent design is not approved for import. |
| Implemented | Freeze: five uses per match; selected area attack: three. One of each per round, shared 3.5-second command cooldown; existing Shield/Focus behavior. Six-round real-socket tests verify limits, duplicates, independent budgets and reconnect replay. |
| Implemented | V9 save/profile/session handling; v9.0.1 draft, sold-out shop, pending reward and replacement-socket fixes. Current client suite passes 27 cases. |
| Implemented | Original SNES-era fantasy art: 56 unit sprites, 49 icons, 27 textures, nine UI/scenery assets. Bundled art/custom override/fallback/HTTP tests pass. Prior Version 10 mobile width/wrap fixes are present. |
| Partial / prototype-limited | Competitive online trust: client-calculated battles; in-memory rooms; reconnect requires a live retained room/seat plus browser credentials/private state. Server defines a two-minute disconnect grace, 30-minute room idle timeout and 90-second battle-report timeout. |
| Partial / prototype-limited | V9 save compatibility is supported; V7/V8 entries are left untouched and not migrated. Custom art/music hooks exist; unuploaded user overrides are unknown. Procedural music remains the existing soundtrack. |
| Planned / not approved to implement | Earlier documents propose further recovery coverage, accounts, ratings, durable rooms and server-authoritative simulation. No clearly approved post-Version-10 creative milestone was located. |
| Intentionally unavailable | Hardcore Party and active commander spells in same-device Local Duel; these are not classified as bugs. |
| Broken / known issues | No game failure reproduced in completed checks. The Windows launcher's console banner still says Version 9, although package and game title identify 1.0.1 / Version 10; retained with the existing launcher. |
| Unverified | Current visual/mobile behavior, native browser storage durability, complete Local Duel handoff/reward/awakening reload flows, long/backgrounded connections, Party edge cases, live Cloudflare/Render access, load/anti-cheat and competitive balance. |

## Checks actually performed in this Work inspection

Environment: Node **v24.19.0**, npm **11.9.0**, Python **3.12.13**. The existing suite ran unchanged and exited **0**.

| Command/check | Observed result |
|---|---|
| `npm run test:rules` | PASS: roster, elements, 1,000 mirrored/connected three-round arenas, seeded bans, affinities and zero charges. |
| `npm run test:server` | PASS: existing public matchmaking/private lobby scenarios. |
| `npm run test:commands` | PASS: six rounds, independent budgets, idempotence, loadout lock and reconnect replay. |
| `npm run test:client` | **27 passed**, zero failed. VM harness uses modeled DOM/storage; not native browser persistence. |
| `npm run test:http` | **13 passed**, zero failed, including `/socket`, CSS/JS and every bundled PNG. |
| `npm run test:art` | **11 passed**, zero failed, including protected hashes, V9 schema and override/fallback paths. |
| `node --check` | PASS for server, rules, art script and extracted inline client script. |
| Fresh `npm start` rehearsal | PASS: `/health`, `/`, `/rules.js`, `/pixel-theme.css`, `/pixel-art.js` and a unit PNG all returned HTTP 200. Test process then stopped cleanly. |
| Browser interaction | **INCOMPLETE**: browser setup succeeded but navigation stalled and the tool call was interrupted. No current browser playtest or visual pass is claimed. |

The Python Playwright package was absent from the checked Python interpreter. The four existing Python browser harnesses were inspected but not rerun. Their bundled earlier reports/screenshots remain historical evidence. They use source-loaded documents and modeled localStorage; the earlier reported browser-navigation restriction is not a newly established cause of this session's stall.

After the interruption, a request to the no-longer-reachable initial server failed; `startup-http.json` retains that result. A separately controlled fresh startup succeeded, recorded in `startup-http-rehearsal.json`. Do not misclassify the stopped process as a reproduced game defect. npm's environment/update notices were nonfatal and no dependency update was performed.

New raw evidence is isolated under `docs/work-2026-09-08/`; historical evidence was not overwritten. All 269 original baseline files remain byte-identical.

For optional browser checks on a development machine that supports them, use a **disposable extracted copy**, because some harnesses write into historical evidence paths:

```sh
python tests/browser-pixel-test.py
python tests/browser-recovery-test.py --output docs/recovery-new.json
python tests/browser-online-recovery.py --output docs/online-recovery-new.json
```

`tests/browser-validation.py` additionally expects a running game server on port **8099**. POSIX example in a separate terminal: `PORT=8099 npm start`; then `python tests/browser-validation.py`. These commands are documented, not claimed as executed here.

## Preservation contract

Preserve the user's creative leadership and existing original 16-bit fantasy artwork. Never rebuild missing source from summaries. Version 10's art milestone is already implemented.

| Contract | Keep |
|---|---|
| Offline save | `aetherboard-auto-chess-v9-arena`, serialized version **9**. |
| Profile | `aetherboard-arena-profile-v1`. |
| Online session | `aetherboard-online-session-v9`. |
| Private planning state | `aetherboard-online-game-state-v9`, envelope version **2**. |
| Gameplay | Stable IDs, costs, balance, map seed/PRNG behavior, mirroring, chapter timing, commands and casualty rules. |
| Network | Existing endpoints, message types/fields, side mapping, tokens, reconnect/replay and authority rules. |
| Customization | Existing `CUSTOM_ASSETS.unitImages`, `CUSTOM_ASSETS.musicUrl`, `ONLINE_CONFIG.serverUrl`, user files and fallback priority. |
| Hosting | Existing launch commands, ports, Docker/Render files and tunnel destination. |

Use the same browser profile and exact origin to continue a V9 save. A changed temporary tunnel address uses separate browser storage. Do not clear site data. Compare any user's deployed/local edits before replacing files. Restarting the server clears rooms, so release between matches. Broad client extraction, protocol changes, new save namespaces and gameplay RNG changes have a large regression surface.

## Next increment — proposal for the creative lead

**Local Duel interruption recovery**, covering Standard and Hardcore:

1. Extend the existing client harness to reload at the first-player lock/handoff, second-player draft completion, next-round handoff and an unclaimed awakening/reward choice.
2. Assert the correct active player, separate formations/economies, ready flags, privacy handoff, pending decisions, map seed and spent charges. Settle each choice once and verify no duplication.
3. If a failure is reproduced, apply a localized client fix and a regression case. Preserve the existing V9 serialization and multiplayer/backend contracts; no new mode, artwork or balance change.
4. Run the six existing suites and focused new tests. Perform real browser acceptance when available, with any remaining limitation explicitly recorded. Package source, changelog and handoff together.

This proposal follows a documented testing gap, not a confirmed bug. Await the user's choice before treating it as the next milestone. Server-authoritative combat, accounts/ranking and new gameplay concepts remain separate decisions.

## Change record and recovery

This increment adds the handoff, a concise Work changelog and fresh inspection/test evidence only. Release metadata stays **1.0.1**; all original source, artwork, tests and launch/deployment files are unchanged. The new Work source ZIP is a complete runnable copy with these additions, not a patch and not a new feature release.

Recover the exact source baseline from the preserved original `aetherboard_v10_1_0_1.zip`, verifying its SHA-256 above. The per-file manifest allows comparisons before future edits. Restoring source does not restore a lost server room or undo later saved gameplay.
