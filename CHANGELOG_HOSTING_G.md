# Hosting G — 21 December 2026

Continues the complete Bonds F release; no combat, art, economy, save-schema or multiplayer-protocol changes.

- Added GitHub Pages deployment and pull-request test workflows. Main-branch deployment runs the test suite, builds a static-only artifact and deploys through the official Pages actions with explicit permissions.
- Added `npm run build:pages`, a guarded reproducible copy of the public game into `_site`. All paths remain relative so repository subpaths work. A repository variable can inject the multiplayer server URL; the build rejects insecure or malformed configuration before overwriting output.
- Added public hosting configuration and endpoint normalization. Node-hosted games keep same-origin `/socket`. Static Pages builds with no server stop with an explanatory message instead of trying a nonexistent GitHub WebSocket endpoint. Legacy `ONLINE_CONFIG.serverUrl` remains supported. Existing transport/reconnect logic is retained.
- Added online-host status in title Settings, clearer timeout guidance, and a root launcher for direct branch publishing that preserves invite queries.
- Added `npm run check:host -- GAME_URL SERVER_URL` to check live HTML/assets, `/health` and WebSocket greeting without creating a room.
- Render retains its existing service name, region, plan, start command and health path. The build command uses `npm ci --omit=dev`; a new `.node-version` selects Node 24. Dockerfile and launch scripts are unchanged.
- Added exact deployment steps and troubleshooting. No GitHub or hosting account was connected and no public deployment was performed. The hosting configuration and integrations were verified locally; actual provider build/deploy execution, TLS termination and live browser behavior remain unverified.

Validation: complete existing suite plus new hosting integration tests; final targeted hosting suite includes the live-host checker. Evidence in `docs/hosting-g/`. Asset delivery tested under a repository prefix, all public bytes checked, 388 PNGs preserved, and the actual client connected to a separate production Node server. Original protected-function exceptions add only `onlineServerUrl` and `connectOnline`; exact permitted Render install-command and generated-output ignore-list differences are checked separately.

Run source and server from the same release. Changing website origins does not migrate browser saves. Server process restarts still clear in-memory rooms. Free Render services sleep; reconnect is not durable room storage. These existing hosting limits are recorded in the setup guide.
