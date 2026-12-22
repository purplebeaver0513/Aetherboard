/* For a separate multiplayer host, set serverUrl to its HTTPS address.
   Leave blank when using npm start / Render to serve the whole game.
   GitHub Actions can inject AETHERBOARD_SERVER_URL without editing this file. */
globalThis.AetherHostingConfig = Object.freeze({
  serverUrl: "",
  staticHosting: false
});
