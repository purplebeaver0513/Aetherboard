# Put Aetherboard on GitHub and host it

This is the complete **Hosting G** project, continuing Bonds F. All game art, type synergies, skills, saves and multiplayer rules are included.

**Choose your hosting:**

| What you want | Use |
|---|---|
| One website with local modes, private rooms and public matchmaking | GitHub repository + **Render Web Service** (recommended for the full game) |
| A GitHub Pages link for local modes | GitHub repository + the included **Pages workflow** |
| GitHub Pages with online multiplayer too | Pages workflow + the Render server address as a repository variable |

GitHub Pages serves static files. It cannot run the included Node/WebSocket server. Local Expedition, Endless and same-device Duel work without that server. Cross-device rooms need it.

## 1. Upload the complete project

Extract the ZIP first. Upload the **contents**, not the ZIP or an extra outer folder. Your repository's top level must contain `package.json`, `server.js`, `public/`, `render.yaml`, `tools/`, `tests/` and `.github/workflows/`.

For an existing Aetherboard repository, clone it with GitHub Desktop, copy these extracted files into that clone, review the changes, commit and push. Retain any local custom art or server address you previously set. Do not put this game in an unrelated project's repository.

For a new repository, create an empty GitHub repository named `Aetherboard`, clone it with [GitHub Desktop](https://desktop.github.com/), copy the extracted contents into that local folder, then commit and push to **main**. GitHub Desktop includes the deployment workflow folder. The complete project contains hundreds of assets, so it is easier than uploading files one at a time in the browser. On a free GitHub account, Pages requires a public repository; GitHub paid plans may support Pages from private repositories. The Pages website itself is normally public.

Do not upload `_site`, `node_modules`, local credentials or a ZIP in place of the source. `_site` is generated and ignored by Git.

## 2. Host the full game on Render

1. Sign in to [Render](https://dashboard.render.com/), choose **New → Web Service**, and connect the Aetherboard GitHub repository.
2. Select **main**. Leave **Root Directory blank** when the files are at the top level.
3. Use **Node**, Build Command **`npm ci --omit=dev`**, Start Command **`npm start`**, and Health Check Path **`/health`**. The `.node-version` file selects Node 24. The server already binds to `0.0.0.0` and Render's `PORT`.
4. Choose your instance plan and create the service. The included `render.yaml` also supports a Blueprint deployment; use either route, not both. Its existing service name/region/free-plan declaration are retained for compatibility.
5. Wait for **Live**, then open the actual URL Render assigns. Share that URL with friends. The full game and multiplayer use that same URL; there is no additional URL to configure.

A free Render instance sleeps after 15 idle minutes and may take about a minute to wake. Open its website and let it load before opening online rooms. Rooms live in server memory and are lost when the process restarts/redeploys/sleeps; reconnect preserves a seat only while the same server process still has it. Deploy updates between matches. Keep one instance: rooms are not shared across multiple processes. No always-on availability or durable room storage is claimed.

## 3. Enable the GitHub Pages website (optional)

1. In the GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open **Actions → Publish Aetherboard to GitHub Pages → Run workflow**, select **main**, and run it. Future pushes to main run it automatically.
4. Wait for the build/tests and deployment to finish. Open the URL displayed by the deployment or Pages settings, usually `https://YOUR-USERNAME.github.io/Aetherboard/`.

The workflow tests the game, builds `_site`, and uploads only the public game files. It supports project subpaths and custom domains without changing asset URLs. Configure a custom domain in GitHub's Pages settings if wanted; no domain is purchased or assigned by this package.

If you instead publish the repository root directly from a branch, the root launcher opens `public/` and preserves invite parameters. The tested/recommended route is the Actions workflow above.

## 4. Connect Pages to multiplayer (optional)

First deploy the Render web service above. Then in the GitHub repository:

1. **Settings → Secrets and variables → Actions → Variables → New repository variable**.
2. Name: **`AETHERBOARD_SERVER_URL`**.
3. Value: the actual public Render service URL, e.g. `https://YOUR-SERVICE.onrender.com` (replace this example with your URL; use neither the Render dashboard nor the GitHub repository URL).
4. Run **Publish Aetherboard to GitHub Pages** again. Reload the game after deployment.

The build converts that HTTPS URL to `wss://…/socket`. Everyone opening this Pages site then uses the same server, so invite links, private rooms and matchmaking work together. For manual static hosting, you can set `serverUrl` in `public/hosting-config.js` before building. No secret is needed: this is a public server address. Without a configured server, the game explains that online rooms are unavailable; local modes continue to work.

## Verify your live deployment

Using Node.js 24 locally:

```sh
npm run check:host -- https://YOUR-SERVICE.onrender.com/ https://YOUR-SERVICE.onrender.com
```

For Pages plus a separate Render server:

```sh
npm run check:host -- https://YOUR-USERNAME.github.io/Aetherboard/ https://YOUR-SERVICE.onrender.com
```

Replace the example URLs. This checks the actual game HTML, linked scripts/styles, server `/health`, and a real WebSocket greeting without creating rooms. Then open the same website on two devices, create a Private Lobby, join using the invite link, start a match and test a reload/reconnect. A six-character code only works for clients using the same server.

## Local launch and saves

`npm start` still serves the full game at http://localhost:8080. Node.js 22 remains the minimum; Node 24 is used by the new CI/Render configuration and was used for this package's local verification. Run `npm test` for all checks; `npm run build:pages` builds the static artifact.

Existing V9 save keys and data formats are unchanged. Browser saves belong to the website origin and browser profile: a save at localhost or a Render address does not automatically appear at a new GitHub Pages address. Keep the old address/profile available for existing runs. All online participants should use the same release.

## Troubleshooting

- **README/404 instead of game:** use the deployment's website link, select GitHub Actions in Pages settings, and check that source files are at the repository root.
- **No workflow listed:** `.github/workflows/pages.yml` was not uploaded, or the files are inside an extra outer folder.
- **Workflow fails at Configure Pages:** enable Pages with Source = GitHub Actions, then run the workflow again. Repository/account policy may require an administrator to allow Pages or Actions.
- **Assets missing:** upload all of `public/`, including both art directories. Do not move individual files around.
- **Local modes work but online does not:** set the repository variable above and redeploy; Pages alone has no server. Check Settings → Online play in the game.
- **Render fails to start:** Root Directory must point to the folder with `package.json`; use `npm start`, not a static-site service. Open the deploy logs and verify `/health`.
- **Online connection fails after idle:** allow the Render service to wake, then return to the online menu and retry. A restarted service cannot recover old rooms.

## What was verified here

The full test suite passed, including original room/reconnect tests. Hosting checks served the built game under `/Aetherboard/`, fetched every public file and all 388 PNGs, preserved invite paths, validated secure server URLs, and connected the actual client to a separate Node server. The live-host checker was exercised against those local services. These are local integration checks: **no GitHub repository or Render account was connected, no public deployment was made, and no live public URL or browser playtest was verified**.

Official references checked 21 December 2026:

- [GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [GitHub Pages workflow and permissions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Select GitHub Actions as Pages source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Render Web Services](https://render.com/docs/web-services), [WebSockets](https://render.com/docs/websocket), [Node version selection](https://render.com/docs/node-version), [free instance limits](https://render.com/docs/free)
