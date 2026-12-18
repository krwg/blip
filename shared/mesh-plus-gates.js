
export const MESH_PLUS_FEATURES = {
  animated_bg: 'animated_bg',
  sound_pack: 'sound_pack',
  melody_pack: 'melody_pack',
  projects_board: 'projects_board',
  projects_canvas: 'projects_canvas',
  projects_pad_history: 'projects_pad_history',
  projects_clipboard_unlimited: 'projects_clipboard_unlimited',
  theme_editor: 'theme_editor',
  profile_gif: 'profile_gif',
  chat_export_themed: 'chat_export_themed',
};

export const PREMIUM_ANIMATED_BG_IDS = ['ember', 'rift'];

export const FREE_SOUND_PACK_IDS = ['signal', 'pulse', 'nest'];
export const PREMIUM_SOUND_PACK_IDS = ['wire', 'static'];

export const FREE_MELODY_PACK_IDS = ['mesh', 'grid', 'nest'];
export const PREMIUM_MELODY_PACK_IDS = ['beacon', 'chime'];

const DEFAULTS = {
  animatedBgId: 'none',
  uiSoundPack: 'signal',
  uiMelodyPack: 'mesh',
};

/** 2.5.0 Spark — former MESH+ features are free for everyone. */
export function uiShowsPremiumTier(_cfg) {
  return true;
}

export function readTierFlag(_cfg) {
  return true;
}

export function readEntitlementMarker(cfg) {
  return !!(cfg?.meshPlusLicenseId || cfg?.meshPlusLicenseMasked);
}

export function readActiveEntitlement(_cfg) {
  return true;
}

export function gateAllowsCapability(_cfg, _feature) {
  return true;
}

/** All values free — MESH+ gates removed. */
export function freeTierAllowsValue(_cfg, _feature, _value) {
  return true;
}

/** Never strip prefs — everything is unlocked. */
export function premiumResetPatch(_config) {
  return null;
}

export function sanitizePremiumPrefs(_config, updates, _meshPlusActive) {
  return updates;
}

export function applyPremiumReset(config, _meshPlusActive) {
  return config;
}
