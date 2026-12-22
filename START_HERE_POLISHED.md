> Superseded by **Skills & awakenings C**. Use [START_HERE_SKILLS.md](START_HERE_SKILLS.md) for the current package. These polish-B instructions are retained as history.

# Aetherboard Arena — Version 10 / 1.0.1 · Visual polish B

This is the **complete runnable game**, continuing animation revision A. The requested screenshot fixes are integrated.

## Launch

1. Extract the complete ZIP into a separate folder. Keep your previous folder as a backup.
2. Use Node.js **22 or newer**.
3. In the folder containing `package.json`, run `npm start`.
4. Open `http://localhost:8080` in your browser.

The landscape title screen appears first. **Play** opens the familiar menu with 25-round Expedition, Endless, Hardcore, Local Duel and online options. Settings and Changelog are beside each other at the top left. Existing online session recovery and invitation links retain their direct entry flow.

The Windows `START_AETHERBOARD.bat` and shell `start-aetherboard.sh` launchers are included unchanged. No build, asset generation or additional runtime dependency is needed. The asset gallery remains at `http://localhost:8080/art-gallery.html`.

## Upgrade and saves

Use the same browser profile and origin/address to continue your existing V9 save. Transfer any personal custom assets and `CUSTOM_ASSETS` edits from your own copy before replacing it. This source preserves the existing custom-image priority.

Deploy the complete client and shared `public/rules.js` together, and have all players refresh between matches. The approved biome correction changes hazard and weather selection; mixing old and new clients can produce different terrain effects. Restarting the existing in-memory server clears its active rooms, so upgrade between matches. Hosting configuration and launch commands are unchanged; no live deployment was performed.

## Checks

`npm test` passes all eight suites: rules, server, commander/reconnect, client compatibility, HTTP, pixel art, animation and visual polish. This includes 72 named Node test cases plus the three standalone rules/server/commander programs.

Browser layout and live visual acceptance are **not yet verified**: this session's browser policy blocked the local preview. See `CHANGELOG_POLISH_B.md` for changes and the remaining visual checklist, and `docs/visual-polish/tests-final.txt` for the actual successful test output.
