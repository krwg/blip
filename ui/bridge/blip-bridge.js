import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { openUrl } from "@tauri-apps/plugin-opener";

const ELECTRON_DEFAULTS = {
  blipId: 1,
  displayName: "Anonymous",
  language: "en",
  udpPort: 42069,
  tcpPort: 42070,
  themeId: "dark-signal",
  themeMode: "dark",
  theme: "dark",
  accentId: "mint",
  accentCustomHex: "",
  animatedBgId: "none",
  customAvatar: false,
  profileGifActiveId: "",
  hasProfileGif: false,
  reduceMotion: false,
  uiMotion: true,
  reactiveBackground: false,
  overlayEnabled: false,
  overlayClickThrough: true,
  presenceDetectEnabled: false,
  presenceShareEnabled: false,
  presencePreferGames: true,
  presencePinnedApp: "",
  defaultReactionEmoji: "❤️",
  closeToTray: true,
  launchAtLogin: false,
  desktopNotifications: true,
  desktopCallNotifications: true,
  doNotDisturb: false,
  uiSoundsEnabled: true,
  uiSoundsVolume: 0.7,
  notifySoundsVolume: 1,
  callSoundsVolume: 1,
  videoVolume: 1,
  uiSoundPack: "signal",
  uiMelodyPack: "nest",
  typingSoundEnabled: false,
  uiSkin: "pixel",
  windowControlStyle: "auto",
  toastDurationSec: 9,
  idleAwayMinutes: 5,
  uiMotion: true,
  reduceMotion: false,
  nestGlassStrength: 1,
  nestRadiusScale: 1,
  audioInputDeviceId: "",
  audioOutputDeviceId: "",
  globalShortcutsEnabled: true,
  pushToTalkEnabled: false,
  pushToTalkKey: "v",
  presenceStatus: "online",
  presenceText: "",
  customStatus: "",
  meshPublicKey: "",
  meshPrivateKey: "",
  trustedPeerIds: [],
  blockedPeerIds: [],
  maxFileTransferGb: 10,
  fileTransferSpeed: "normal",
  devMeshTrace: false,
  devBeaconEnabled: false,
  devProjectsEnabled: false,
  projectsClipboardEnabled: false,
  developerMode: false,
  streamQuality: "max",
  fullscreenQuality: "max",
  clipboardSyncMode: "off",
  iceEnabled: false,
  iceServerLines: "",
  knownPeerKeys: {},
  appIconVariant: "default",
  achievementsEnabled: false,
  meshPlusKey: "",
  meshPlusActive: false,
};

function stub(name, value = null) {
  return async (..._args) => {
    console.debug(`[blip-bridge] stub ${name}`);
    return value;
  };
}

function onEvent(eventName, cb) {
  let unlisten = () => {};
  const ready = listen(eventName, (e) => cb(e.payload))
    .then((fn) => {
      unlisten = fn;
    })
    .catch((err) => {
      console.warn(`[blip-bridge] listen ${eventName}`, err);
    });
  const off = () => {
    try {
      unlisten();
    } catch {
      /* ignore */
    }
  };
  off.ready = ready;
  return off;
}

function mergeConfig(raw) {
  const cfg = { ...ELECTRON_DEFAULTS, ...(raw || {}) };
  if (cfg.theme && !cfg.themeMode) cfg.themeMode = cfg.theme;
  if (cfg.themeMode && !cfg.theme) cfg.theme = cfg.themeMode;
  if (cfg.presenceText && !cfg.customStatus) cfg.customStatus = cfg.presenceText;
  if (cfg.customStatus && !cfg.presenceText) cfg.presenceText = cfg.customStatus;
  if (cfg.blipId == null || cfg.blipId < 1 || cfg.blipId > 64) cfg.blipId = 1;
  cfg.language = "en";
  cfg.typingSoundEnabled = false;
  cfg.animatedBgId = "none";
  cfg.accentCustomHex = "";
  cfg.reactiveBackground = false;
  cfg.uiSoundPack = "signal";
  cfg.uiMelodyPack = "nest";
  if (cfg.uiSkin !== "nest") cfg.uiSkin = "pixel";
  if (cfg.windowControlStyle !== "windows" && cfg.windowControlStyle !== "mac") {
    cfg.windowControlStyle = "auto";
  }
  const themeFromPersist =
    cfg.theme === "light" || cfg.theme === "dark" || cfg.theme === "auto"
      ? cfg.theme
      : null;
  const themeFromMode =
    cfg.themeMode === "light" || cfg.themeMode === "dark" || cfg.themeMode === "auto"
      ? cfg.themeMode
      : null;
  const themeRaw = themeFromPersist || themeFromMode || "dark";
  cfg.theme = themeRaw;
  cfg.themeMode = themeRaw;
  cfg.developerMode = !!cfg.developerMode;
  if (typeof cfg.notifySoundsVolume !== "number") cfg.notifySoundsVolume = 1;
  if (typeof cfg.callSoundsVolume !== "number") cfg.callSoundsVolume = 1;
  return cfg;
}

function toRustConfig(config) {
  const c = mergeConfig(config);
  const themeFromPersist =
    c.theme === "light" || c.theme === "dark" || c.theme === "auto" ? c.theme : null;
  const themeFromMode =
    c.themeMode === "light" || c.themeMode === "dark" || c.themeMode === "auto"
      ? c.themeMode
      : null;
  const theme = themeFromPersist || themeFromMode || "dark";
  return {
    blipId: Number(c.blipId) || 1,
    displayName: c.displayName || "Anonymous",
    language: "en",
    presenceStatus: c.presenceStatus || "online",
    customStatus: c.customStatus || c.presenceText || "",
    theme,
    animatedBgId: "none",
    uiSoundPack: "signal",
    uiMelodyPack: "nest",
    uiSoundsEnabled: c.uiSoundsEnabled !== false,
    uiSoundsVolume: Number(c.uiSoundsVolume) || 0.7,
    notifySoundsVolume:
      typeof c.notifySoundsVolume === "number" ? c.notifySoundsVolume : 1,
    callSoundsVolume: typeof c.callSoundsVolume === "number" ? c.callSoundsVolume : 1,
    globalShortcutsEnabled: c.globalShortcutsEnabled !== false,
    closeToTray: !!c.closeToTray,
    launchAtLogin: !!c.launchAtLogin,
    maxFileTransferGb: Number(c.maxFileTransferGb) || 10,
    blockedPeerIds: Array.isArray(c.blockedPeerIds) ? c.blockedPeerIds.map(Number) : [],
    trustedPeerIds: Array.isArray(c.trustedPeerIds) ? c.trustedPeerIds.map(Number) : [],
    knownPeerKeys:
      c.knownPeerKeys && typeof c.knownPeerKeys === "object" ? c.knownPeerKeys : {},
    meshPublicKey: c.meshPublicKey || null,
    meshPrivateKey: c.meshPrivateKey || null,
    accentCustomHex: null,
    profileGifActiveId: c.profileGifActiveId || null,
    hasProfileGif: !!c.hasProfileGif,
    appIconVariant: c.appIconVariant || "default",
    clipboardSyncMode: c.clipboardSyncMode || "off",
    udpPort: Number(c.udpPort) || 42069,
    tcpPort: Number(c.tcpPort) || 42070,
    uiSkin: c.uiSkin === "nest" ? "nest" : "pixel",
    windowControlStyle:
      c.windowControlStyle === "windows" || c.windowControlStyle === "mac"
        ? c.windowControlStyle
        : "auto",
    streamQuality: c.streamQuality || "max",
    fullscreenQuality: c.fullscreenQuality || "max",
    audioInputDeviceId: c.audioInputDeviceId || "",
    audioOutputDeviceId: c.audioOutputDeviceId || "",
    pushToTalkEnabled: !!c.pushToTalkEnabled,
    allowUnencryptedMesh: c.allowUnencryptedMesh !== false,
    iceEnabled: !!c.iceEnabled,
    fileTransferSpeed:
      c.fileTransferSpeed === "slow" || c.fileTransferSpeed === "fast"
        ? c.fileTransferSpeed
        : "normal",
    desktopNotifications: c.desktopNotifications !== false,
    desktopCallNotifications: c.desktopCallNotifications !== false,
    doNotDisturb: !!c.doNotDisturb,
    toastDurationSec: Math.max(2, Math.min(60, Number(c.toastDurationSec) || 9)),
    idleAwayMinutes: Math.max(0, Math.min(120, Number(c.idleAwayMinutes) || 0)),
    uiMotion: c.uiMotion !== false,
    reduceMotion: !!c.reduceMotion,
    nestGlassStrength: Number(c.nestGlassStrength) || 1,
    nestRadiusScale: Number(c.nestRadiusScale) || 1,
    developerMode: !!c.developerMode,
  };
}

const win = getCurrentWindow();

/** @type {import('../../shared/preload-api').BlipPreloadApi} */
const blipApi = {
  platform: navigator.platform?.toLowerCase().includes("win")
    ? "win32"
    : navigator.platform?.toLowerCase().includes("mac")
      ? "darwin"
      : "linux",

  getTrustState: async () => ({
    buildTrust: "verified_build",
    meshPlusTrust: "unverified_mesh_plus",
  }),
  onTrustState: (cb) => {
    cb({
      buildTrust: "verified_build",
      meshPlusTrust: "unverified_mesh_plus",
    });
    return () => {};
  },

  getConfig: async () => mergeConfig(await invoke("get_config")),
  saveConfig: async (patch) => {
    const cur = mergeConfig(await invoke("get_config"));
    const merged = mergeConfig({ ...cur, ...(patch || {}) });
    return mergeConfig(
      await invoke("save_config_cmd", { config: toRustConfig(merged) }),
    );
  },
  factoryReset: async () => {
    const config = mergeConfig(await invoke("factory_reset_cmd"));
    return { ok: true, config };
  },

  activateMeshPlus: stub("activateMeshPlus", {
    ok: false,
    error: "MESH+ removed in Tauri 3.0 — features are free",
  }),
  deactivateMeshPlus: stub("deactivateMeshPlus", { ok: true }),
  getMeshPlusStatus: async () => ({
    active: false,
    keyPresent: false,
    freeTier: true,
    message: "MESH+ subscription removed; ex-premium packs are free",
  }),

  getAppMetadata: () => invoke("get_app_metadata"),
  getAppIconUrl: stub("getAppIconUrl", null),
  getAppIconVariants: stub("getAppIconVariants", [{ id: "default", label: "Default" }]),
  isVoiceCallActive: () => invoke("is_voice_call_active"),

  getAvatarDataUrl: stub("getAvatarDataUrl", null),
  saveAvatar: stub("saveAvatar", { ok: false }),
  clearAvatar: stub("clearAvatar", { ok: true }),
  getProfileGifActiveUrl: stub("getProfileGifActiveUrl", null),
  getProfileGifShareUrl: stub("getProfileGifShareUrl", null),
  getProfileGifHistory: stub("getProfileGifHistory", []),
  saveProfileGif: stub("saveProfileGif", { ok: false }),
  saveProfileGifBytes: stub("saveProfileGifBytes", { ok: false }),
  saveProfileGifPath: stub("saveProfileGifPath", { ok: false }),
  setProfileGifActive: stub("setProfileGifActive", { ok: false }),
  clearProfileGif: stub("clearProfileGif", { ok: true }),
  isGiphyConfigured: stub("isGiphyConfigured", false),
  searchGiphy: stub("searchGiphy", { ok: false, results: [] }),
  trendingGiphy: stub("trendingGiphy", { ok: false, results: [] }),
  importGiphyGif: stub("importGiphyGif", { ok: false }),

  openExternal: async (url) => {
    if (url) await openUrl(String(url));
  },
  showItemInFolder: stub("showItemInFolder", { ok: false }),
  listDisplaySources: stub("listDisplaySources", []),
  prepareDisplayCapture: stub("prepareDisplayCapture", { ok: false }),

  getPeers: async () => {
    const peers = await invoke("get_peers");
    const raw = Array.isArray(peers) ? peers : peers?.peers || [];
    const list = raw.map((p) => {
      const blipId = Number(p.blipId ?? p.blip_id);
      const customStatus = p.customStatus ?? p.custom_status ?? "";
      return {
        ...p,
        blipId,
        displayName: p.displayName ?? p.display_name ?? `Peer ${blipId}`,
        presence: p.presence || "online",
        customStatus,
        presenceText: p.presenceText ?? customStatus,
        online: p.online !== false,
        ips: p.ips || [],
        tcpPort: p.tcpPort ?? p.tcp_port,
        udpPort: p.udpPort ?? p.udp_port,
        latencyMs: p.latencyMs ?? p.latency_ms ?? null,
      };
    });
    const occupiedIds = list.map((p) => p.blipId).filter(Boolean);
    return { peers: list, occupiedIds };
  },
  getNetworkDiagnostics: () => invoke("get_network_diagnostics"),

  getSteamLanStatus: stub("getSteamLanStatus", { enabled: false, active: false }),
  syncSteamLan: stub("syncSteamLan", { ok: false }),
  steamLanHost: stub("steamLanHost", { ok: false }),
  steamLanJoin: stub("steamLanJoin", { ok: false }),
  steamLanLeave: stub("steamLanLeave", { ok: false }),
  steamLanInvite: stub("steamLanInvite", { ok: false }),

  getGithubReleases: stub("getGithubReleases", { ok: true, releases: [] }),
  sendTcpMessage: (payload) => invoke("send_tcp_message", { payload }),
  initiateCall: (payload) =>
    invoke("initiate_call", {
      payload: {
        to: Number(payload?.to),
        sdp: payload?.sdp,
        video: payload?.video !== false,
      },
    }),
  callAccept: (payload) =>
    invoke("call_accept", {
      payload: { to: Number(payload?.to), sdp: payload?.sdp },
    }),
  callReject: (payload) =>
    invoke("call_reject", { payload: { to: Number(payload?.to) } }),
  callCandidate: (payload) =>
    invoke("call_candidate", {
      payload: {
        to: Number(payload?.to),
        candidate: payload?.candidate?.toJSON?.() ?? payload?.candidate,
      },
    }),
  callHangup: (payload) =>
    invoke("call_hangup", { payload: { to: Number(payload?.to) } }),
  callState: (payload) =>
    invoke("call_state", {
      payload: {
        to: Number(payload?.to),
        muted: !!payload?.muted,
        deafened: !!payload?.deafened,
        videoEnabled: !!payload?.videoEnabled,
        screenSharing: !!payload?.screenSharing,
      },
    }),
  reportCallLocalState: (payload) =>
    invoke("report_call_local_state", { payload: payload || {} }),
  reportMissedCall: (payload) =>
    invoke("report_missed_call", {
      payload: {
        peerId: Number(payload?.peerId ?? payload?.peer_id),
        reason: payload?.reason || "missed",
        video: !!payload?.video,
      },
    }),
  onMissedCall: (cb) => onEvent("missed-call", cb),
  callRenegotiate: (payload) =>
    invoke("call_renegotiate", {
      payload: { to: Number(payload?.to), sdp: payload?.sdp },
    }),
  callRenegotiateAnswer: (payload) =>
    invoke("call_renegotiate_answer", {
      payload: { to: Number(payload?.to), sdp: payload?.sdp },
    }),
  pingPeer: (blipId) => invoke("ping_peer", { blipId: Number(blipId) }),
  checkIdConflict: (blipId) =>
    invoke("check_id_conflict", { blipId: Number(blipId) }),
  dialPeer: (blipId) => invoke("dial_peer", { blipId: Number(blipId) }),
  openCallOutgoing: (payload) =>
    invoke("open_call_outgoing", {
      req: {
        peerId: Number(payload?.peerId ?? payload?.peer_id),
        video: payload?.video !== false,
      },
    }),
  closeCallWindow: () => invoke("close_call_window"),
  reportCallWindowReady: () => invoke("report_call_window_ready"),
  callWindowMinimize: () => invoke("window_minimize"),
  callWindowMaximize: () => invoke("window_maximize"),
  callWindowToggleFullscreen: () => invoke("call_window_toggle_fullscreen"),
  callWindowIsFullscreen: () => invoke("call_window_is_fullscreen"),
  callWindowToggleFullScreen: () => invoke("call_window_toggle_fullscreen"),
  callWindowIsFullScreen: () => invoke("call_window_is_fullscreen"),
  checkForUpdates: stub("checkForUpdates", { ok: true, upToDate: true }),
  quitAndInstall: stub("quitAndInstall", { ok: false }),
  showMessageNotification: async (payload) => {
    try {
      const { sendNotification } = await import("@tauri-apps/plugin-notification");
      await sendNotification({
        title: payload?.title || "BLIP",
        body: payload?.body || payload?.text || "",
      });
    } catch {
      /* optional */
    }
  },
  onUpdateStatus: (cb) => onEvent("update-status", cb),
  onPeersUpdated: (cb) =>
    onEvent("peers-updated", (peers) => {
      const raw = Array.isArray(peers) ? peers : [];
      const list = raw.map((p) => {
        const blipId = Number(p.blipId ?? p.blip_id);
        const customStatus = p.customStatus ?? p.custom_status ?? "";
        return {
          ...p,
          blipId,
          displayName: p.displayName ?? p.display_name ?? `Peer ${blipId}`,
          presence: p.presence || "online",
          customStatus,
          presenceText: p.presenceText ?? customStatus,
          online: p.online !== false,
          ips: p.ips || [],
          tcpPort: p.tcpPort ?? p.tcp_port,
          udpPort: p.udpPort ?? p.udp_port,
          latencyMs: p.latencyMs ?? p.latency_ms ?? null,
        };
      });
      cb({
        peers: list,
        occupiedIds: list.map((p) => p.blipId).filter(Boolean),
      });
    }),
  onTcpMessage: (cb) => onEvent("tcp-message", cb),
  onSeedUdp: (cb) => onEvent("seed-udp", cb),
  onConfigUpdated: (cb) => onEvent("config-updated", cb),
  onNotificationOpenChat: (cb) => onEvent("notification-open-chat", cb),
  onIncomingCall: (cb) => onEvent("incoming-call", cb),
  onCallOutgoing: (cb) => onEvent("call-outgoing", cb),
  onCallAnswer: (cb) => onEvent("call-answer", cb),
  onCallCandidate: (cb) => onEvent("call-candidate", cb),
  onCallRejected: (cb) => onEvent("call-rejected", cb),
  onCallEnded: (cb) => onEvent("call-ended", cb),
  onCallState: (cb) => onEvent("call-state", cb),
  onCallRenegotiate: (cb) => onEvent("call-renegotiate", cb),
  onCallRenegotiateAnswer: (cb) => onEvent("call-renegotiate-answer", cb),
  onGlobalNavigate: (cb) => onEvent("global-navigate", cb),
  onGlobalToggleDnd: (cb) => onEvent("global-toggle-dnd", cb),
  onGlobalHangup: (cb) => onEvent("global-hangup", cb),
  onOverlayToggleMute: (cb) => onEvent("overlay-toggle-mute", cb),
  onCallPttHeld: (cb) => onEvent("call-ptt-held", cb),
  onFileSendProgress: (cb) => onEvent("file-send-progress", cb),
  onBeaconIngestProgress: (cb) => onEvent("beacon-ingest-progress", cb),
  onBeaconOpenSeed: (cb) => onEvent("beacon-open-seed", cb),
  onBeaconOpenBlipFile: (cb) => onEvent("beacon-open-blip-file", cb),

  beaconSendUdp: stub("beaconSendUdp", { ok: false }),
  getBeaconPaths: stub("getBeaconPaths", {}),
  beaconPickPublishFile: stub("beaconPickPublishFile", null),
  getPathForFile: () => "",
  beaconPublishFromPath: stub("beaconPublishFromPath", { ok: false }),
  beaconServeChunksTcp: stub("beaconServeChunksTcp", { ok: false }),
  sendFileFromPath: stub("sendFileFromPath", { ok: false }),
  receiveFileBegin: (payload) => invoke("receive_file_begin", { req: payload }),
  receiveFileChunk: (payload) =>
    invoke("receive_file_chunk", {
      transferId: payload.transferId || payload.transfer_id,
      index: payload.index,
      dataB64: payload.data || payload.dataB64 || payload.data_b64,
    }),
  receiveFileChunksBatch: stub("receiveFileChunksBatch", { ok: false }),
  receiveFileFinish: (payload) =>
    invoke("receive_file_finish", {
      transferId: payload.transferId || payload.transfer_id,
    }),
  receiveFileAbort: (payload) =>
    invoke("receive_file_abort", {
      transferId: payload.transferId || payload.transfer_id,
    }),

  beaconWriteMeta: stub("beaconWriteMeta", { ok: false }),
  beaconReadMeta: stub("beaconReadMeta", null),
  beaconReadPreview: stub("beaconReadPreview", null),
  beaconWritePreview: stub("beaconWritePreview", { ok: false }),
  setTrayTransferProgress: stub("setTrayTransferProgress", { ok: true }),
  beaconWriteChunk: stub("beaconWriteChunk", { ok: false }),
  beaconWriteChunksBatch: stub("beaconWriteChunksBatch", { ok: false }),
  beaconReadChunk: stub("beaconReadChunk", null),
  beaconReadChunksBatch: stub("beaconReadChunksBatch", []),
  beaconHaveBitmap: stub("beaconHaveBitmap", null),
  beaconChunkExists: stub("beaconChunkExists", false),
  beaconCountChunks: stub("beaconCountChunks", 0),
  beaconListLocal: stub("beaconListLocal", []),
  beaconSaveAssembled: stub("beaconSaveAssembled", { ok: false }),
  beaconDeleteSeed: stub("beaconDeleteSeed", { ok: false }),
  beaconSeedExists: stub("beaconSeedExists", false),
  beaconReadBlipFile: stub("beaconReadBlipFile", null),

  windowMinimize: () => invoke("window_minimize"),
  windowMaximize: () => invoke("window_maximize"),
  windowClose: () => invoke("window_close"),
  startDrag: async () => {
    try {
      await win.startDragging();
    } catch {
      /* ignore */
    }
  },

  openGroupCall: stub("openGroupCall", { ok: false, error: "group call WIP on Tauri" }),
  openGroupCallIncoming: stub("openGroupCallIncoming", { ok: false }),
  leaveGroupCall: stub("leaveGroupCall", { ok: false }),
  closeGroupCallWindow: stub("closeGroupCallWindow", { ok: true }),
  getGroupForCall: stub("getGroupForCall", null),
  getForegroundPresence: stub("getForegroundPresence", null),
  overlayPushStats: stub("overlayPushStats", { ok: false }),
  newId: () => invoke("new_id"),
};

window.blip = blipApi;
window.trustState = {
  buildTrust: "verified_build",
  meshPlusTrust: "unverified_mesh_plus",
};

console.info("[blip-bridge] NestUI → Tauri bridge ready");
