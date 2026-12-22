/* Hosting configuration only: no save writes, gameplay state or network requests. */
(function(root) {
  'use strict';
  function normalizeServerUrl(value, location = root.location || {}) {
    const raw=String(value||'').trim();
    if(!raw)return '';
    let url;try{url=new URL(raw);}catch{throw new Error('Use the full HTTPS address of your multiplayer server.');}
    if(!['https:','http:','wss:','ws:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)
      throw new Error('The multiplayer server must be an HTTP(S) or WebSocket address without credentials or query parameters.');
    if(url.protocol==='https:')url.protocol='wss:';
    if(url.protocol==='http:')url.protocol='ws:';
    if(location.protocol==='https:'&&url.protocol!=='wss:')throw new Error('An HTTPS game page requires a secure wss:// multiplayer server.');
    if(url.pathname==='/'||url.pathname==='')url.pathname='/socket';
    return url.toString();
  }
  function endpoint(legacy='',location=root.location||{},config=root.AetherHostingConfig||{}) {
    const raw=String(legacy||config.serverUrl||'').trim();
    if(raw)return normalizeServerUrl(raw,location);
    const host=String(location.host||'').toLowerCase();
    if(config.staticHosting||host.endsWith('.github.io')||host==='github.io')return '';
    return ['https:','http:'].includes(location.protocol)?`${location.protocol==='https:'?'wss:':'ws:'}//${host}/socket`:'';
  }
  function status(location=root.location||{},config=root.AetherHostingConfig||{}) {
    try{return endpoint('',location,config)?'Online server configured. Private lobbies and matchmaking use the same server.':'Local modes are ready. Online rooms become available when the site owner connects a multiplayer server.';}
    catch(error){return error.message;}
  }
  root.AetherHosting=Object.freeze({normalizeServerUrl,endpoint,status});
})(globalThis);
