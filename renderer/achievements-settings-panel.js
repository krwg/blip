import { buildPanelTitleRow } from './settings-ui.js';
import { t } from './i18n.js';

/** Achievements section kept empty for CraftUI 1.0. */
export function buildSettingsAchievementsPanel(_state, _api) {
  const frag = document.createElement('div');
  frag.className = 'settings-panel settings-panel--achievements settings-panel--centered';
  frag.appendChild(buildPanelTitleRow('settings.section_achievements'));
  const empty = document.createElement('p');
  empty.className = 'hint settings-empty-hint';
  empty.textContent = t('achievements.empty') || 'Nothing here yet.';
  frag.appendChild(empty);
  return frag;
}
