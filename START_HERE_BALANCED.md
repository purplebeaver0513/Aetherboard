# Aetherboard Arena — Balance D

Complete Version 10 / 1.0.1 game, continuing Skills & awakenings C.

1. Extract the complete ZIP into a separate folder. Keep the previous copy.
2. Use Node.js **22 or newer**.
3. Run `npm start` from the folder containing `package.json`.
4. Open `http://localhost:8080`.

No build or extra runtime dependency is required. Existing Windows/shell launchers and hosting configuration remain included.

Ascendance is weaker across all eight elemental ultimates. All 56 mana-skill pairs were reviewed, with 46 alternatives retuned. The first skills stay as the established baseline. Select an owned board/bench spirit during planning to choose its skill; the four permanent awakening choices still appear at two stars.

See `CHANGELOG_BALANCE_D.md` for the concise changes, `SKILL_CATALOG.md` for current effects, and `BALANCE_REPORT.md` for all pairs, exact before/after descriptions and test limits. The title-screen Changelog identifies **Balance D**. Existing art and the `/skills-gallery.html` animation preview are retained.

Use the same browser profile and exact game address for V9 saves. Copy personal custom assets/override edits from your own version before replacing it. Saved skill and awakening choices remain valid and receive the current balance values when loaded.

Upgrade the complete package and refresh every client **between matches**. Different balance revisions simulate different combat, even though the save schema and network message format remain the same. Restarting the existing in-memory server clears active rooms, as before. No deployment was performed.

`npm test` passes all **11 suites**, including **91 named Node test cases** and four standalone programs. The separate balance audit ran 2,016 normal casts, 672 ultimate casts and 896 full battles on each revision. These are automated simulation checks; browser layout/performance and player-match balance still need acceptance testing.
