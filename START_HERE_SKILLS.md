> Superseded by **Balance D**. Use [START_HERE_BALANCED.md](START_HERE_BALANCED.md) and [CHANGELOG_BALANCE_D.md](CHANGELOG_BALANCE_D.md) for current values and checks. These Skills C notes are preserved history.

# Aetherboard Arena — Skills & awakenings C

Complete runnable source, continuing Version 10 / 1.0.1 · Visual polish B.

## Launch

1. Extract the complete ZIP into a separate folder; keep your previous copy.
2. Use Node.js **22 or newer**.
3. From the folder containing `package.json`, run `npm start`.
4. Open `http://localhost:8080`.

No build step, asset generation or additional runtime dependency is required. Existing Windows/shell launchers and hosting configuration are included. The landscape title screen, Settings/Changelog buttons and existing mode menu remain in place.

## Choose your skills

Select an owned spirit on the board or bench during planning. Its panel now shows **two mana-skill cards** with descriptions and mana costs. Click either to equip it; switch freely before locking your formation. Your chosen skill casts automatically at full mana. Every spirit keeps its original skill as the default and has a newly named alternative.

When a spirit reaches two stars, choose **one permanent awakening** from four:

| Choice | Effect |
|---|---|
| Primal Force | Existing +20% attack and +22% ability power. |
| Adaptive Guard | Existing +25% maximum HP, +12 armour and at least 10 starting mana. |
| **Renewal** | After each successful mana cast, heal the two most injured living allies for **8% of their own maximum HP**. The caster is eligible. |
| **Ascendance** | The spirit's first full-mana cast each battle becomes its **elemental ultimate**. Later casts use the equipped skill. Revival cannot grant a second ultimate; a new battle resets it. |

Skill selection is separate from awakening selection. Existing permanent Force/Guard choices stay as chosen. Renewal does not revive fallen spirits. An ultimate replaces a normal cast and spends the same full-mana cost; it is automatic, like other spirit skills.

There are 56 alternative skills using 30 combat behaviors, 35 ordinary animation styles, a Renewal healing effect and eight distinct elemental ultimate animations. See `SKILL_CATALOG.md` for every spirit's pair and exact effects.

## Animation preview

Open `http://localhost:8080/skills-gallery.html` to select any spirit, preview its two skills and ultimate, pause playback or scrub frames. This uses the shipped animation renderer with sample targets; it does not run combat or access saves. The existing sprite gallery remains at `/art-gallery.html`.

In-game effects follow battle speed and pause, and respect the operating system's reduced-motion preference. Damage numbers and ultimate names use the existing pixel text renderer. The included `docs/skills-c/Aetherboard_Ultimate_Preview.gif` is a renderer preview, not a browser gameplay capture.

## Upgrade

Use the same browser profile and exact address/origin for existing V9 saves. Keep personal custom assets and `CUSTOM_ASSETS` edits from your own copy. All 388 existing public PNG assets and the override priority are retained unchanged.

Upgrade the **complete server, client and assets together**, then refresh every player's client between matches. The new optional `skillChoice` field and two awakening IDs must be understood by both ends. An older server can discard them, and mixed client revisions can disagree on combat. Restarting the existing in-memory server clears active rooms, so upgrade between matches. No deployment has been performed.

## Verification

`npm test` passes all **10 suites**: rules, server, commander/reconnect, client, HTTP, pixel art, animation, polish, skills and skill sockets. This includes **86 named Node test cases** and four standalone test programs. Original skill outcomes, new casts, healing, ultimate limits, revival, V9 saves and real WebSocket reconnect/loadout replay were checked.

Native SVG animation frames were rendered and visually inspected. Browser layout, mobile interaction and full-match balance acceptance remain pending: the browser security policy blocked the local preview in the preceding work, and no alternate browser route was attempted. The modeled DOM checks are not a live browser playtest.

Read `CHANGELOG_SKILLS_C.md` and `AETHERBOARD_HANDOFF.md` for scope and remaining checks. Raw results are in `docs/skills-c/tests-final.txt`.
