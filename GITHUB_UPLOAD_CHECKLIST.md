# Hosting G upload checklist

1. Extract the complete ZIP and open `START_HERE_GITHUB.md`.
2. Copy the contents into your Aetherboard repository root. Include `.github/workflows/`, `public/`, `tools/`, `tests/`, `server.js`, `package.json`, `package-lock.json`, `render.yaml` and `.node-version`.
3. Preserve any custom image overrides/configuration. Commit and push to `main`, preferably with GitHub Desktop or Git because the asset folders contain hundreds of files.
4. For the complete online game, connect that repository as a Render **Web Service**: `npm ci --omit=dev`, `npm start`, `/health`.
5. For a GitHub Pages link, select **Settings → Pages → GitHub Actions**, then run **Publish Aetherboard to GitHub Pages**. If needed, add `AETHERBOARD_SERVER_URL` as a repository variable with the public Render HTTPS URL and deploy again.
6. Check the assigned live URL, then create/join a private lobby from two devices using that same site/server.

The Pages site cannot run the Node server. Upload source files, not the ZIP. Build output `_site/`, credentials and `node_modules/` do not belong in the repository. The workflow publishes the public game only, not server code/test reports. Public source repositories still expose their committed source as usual.

Deploy between matches. Existing rooms are in server memory. Save formats are preserved, but browser saves do not automatically transfer between localhost, Render and GitHub Pages origins. Keep a recoverable source copy and your original browser profile/site for existing saves.
