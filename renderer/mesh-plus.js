import { t } from './i18n.js';
import { showAppToast } from '../shared/toasts.js';
import { applyPeerMeshPlusBadgeTrust } from './trust-ui.js';
import {
  MESH_PLUS_FEATURES,
  PREMIUM_ANIMATED_BG_IDS,
  PREMIUM_MELODY_PACK_IDS,
  PREMIUM_SOUND_PACK_IDS,
  uiShowsPremiumTier,
  freeTierAllowsValue,
} from '../shared/mesh-plus-gates.js';

export {
  MESH_PLUS_FEATURES,
  PREMIUM_ANIMATED_BG_IDS,
  PREMIUM_SOUND_PACK_IDS,
  PREMIUM_MELODY_PACK_IDS,
  uiShowsPremiumTier,
  freeTierAllowsValue,
};

export function premiumTierEnabled(cfg) {
  return uiShowsPremiumTier(cfg);
}

export function peerShowsPremiumBadge(_peer) {
  return false;
}

export function showPremiumLockedToast() {
  showAppToast({
    title: t('mesh_plus.feature_locked'),
    durationMs: 4200,
  });
}

export function markPremiumGatedOptions(options, feature, cfg) {
  if (uiShowsPremiumTier(cfg)) return options;
  return options.map((opt) => ({
    ...opt,
    meshPlus: !freeTierAllowsValue(cfg, feature, opt.value),
  }));
}

export function fillPremiumGatedDropdown(select, options, current, feature, cfg, onChange) {
  select.innerHTML = '';
  for (const opt of options) {
    const o = document.createElement('option');
    o.value = opt.value;
    o.textContent = opt.label;
    if (opt.meshPlus) o.disabled = true;
    select.appendChild(o);
  }
  const allowed = options.filter((o) => !o.meshPlus);
  const ok = options.some((o) => o.value === current && !o.meshPlus);
  select.value = ok ? current : allowed[0]?.value || options[0]?.value || '';

  select.addEventListener('change', () => {
    const val = select.value;
    const picked = options.find((o) => o.value === val);
    if (picked?.meshPlus || !freeTierAllowsValue(cfg, feature, val)) {
      showPremiumLockedToast();
      const revert = ok ? current : allowed[0]?.value ?? options[0]?.value ?? '';
      select.value = revert;
      return;
    }
    void onChange(val);
  });
}

export function createMeshPlusBadge(_opts = {}) {
  return document.createElement('span');
}

export function appendMeshPlusBadgeToNameRow(_nameRow, _peer) {
  // MESH+ removed
}
