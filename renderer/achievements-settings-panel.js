/**
 * Achievements settings — React Craft panel mounted into this host node.
 * Vanilla markup removed; next screens follow the same mount/cleanup pattern.
 */
export function buildSettingsAchievementsPanel(_state, _api) {
  const frag = document.createElement('div');
  frag.className = 'settings-react-host';

  const mount = document.createElement('div');
  mount.className = 'craft-react-root';
  frag.appendChild(mount);

  let alive = true;
  let unmount = () => {};

  void import('../ui/src/craft/AchievementsPanel.tsx')
    .then(({ mountAchievementsPanel }) => {
      if (!alive) return;
      unmount = mountAchievementsPanel(mount);
    })
    .catch((err) => {
      console.error('[achievements] React mount failed', err);
      if (!alive) return;
      mount.textContent = 'Failed to load Achievements panel.';
    });

  frag._settingsCleanup = () => {
    alive = false;
    unmount();
  };

  return frag;
}
