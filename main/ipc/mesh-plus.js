/**
 * MESH+ / trust IPC (extracted from main/index.js).
 * @see https://github.com/krwg/blip/issues/60
 */

import { ipcMain } from 'electron';
import { toPublicConfig } from '../config-public.js';
import { getAppTrustState, refreshMeshPlusTrust } from '../trust-state.js';

/**
 * @param {object} deps
 * @param {() => object|null} deps.getConfig
 * @param {(cfg: object) => void} deps.setConfig
 * @param {() => import('../discovery.js').Discovery|null} deps.getDiscovery
 * @param {() => void} deps.refreshAppIcons
 * @param {() => void} deps.broadcastTrustState
 * @param {() => void} [deps.clearActiveProfileGif]
 * @param {() => import('electron').BrowserWindow|null} deps.getMainWindow
 * @param {() => void} [deps.closeAuxiliaryWindows]
 * @param {() => void} [deps.clearPeerSockets]
 * @param {() => object} [deps.performFactoryReset]
 * @param {() => void} [deps.unregisterGlobalShortcuts]
 * @param {(channel: string, data: object) => void} [deps.sendToRenderer]
 */
export function registerMeshPlusIpc(deps) {
  const {
    getConfig,
    setConfig,
    getDiscovery,
    refreshAppIcons,
    broadcastTrustState,
    getMainWindow,
    closeAuxiliaryWindows,
    clearPeerSockets,
    performFactoryReset,
    unregisterGlobalShortcuts,
    sendToRenderer,
  } = deps;

  function broadcastConfig(pub) {
    const mainWindow = getMainWindow?.();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('config-updated', pub);
    }
  }

  ipcMain.handle('activate-mesh-plus', () => {
    const config = getConfig();
    refreshMeshPlusTrust(config);
    broadcastTrustState();
    const pub = toPublicConfig(config);
    broadcastConfig(pub);
    return {
      ok: true,
      tier: 'mesh_plus',
      freeTier: true,
      message: 'MESH+ features are free in BLIP 2.5.0 Spark — no key needed',
    };
  });

  ipcMain.handle('deactivate-mesh-plus', () => {
    const config = getConfig();
    const pub = toPublicConfig(config);
    broadcastConfig(pub);
    return {
      ok: true,
      tier: 'mesh_plus',
      freeTier: true,
      message: 'Features stay unlocked in 2.5.0 Spark',
    };
  });

  ipcMain.handle('factory-reset', () => {
    closeAuxiliaryWindows?.();
    clearPeerSockets?.();
    const config = performFactoryReset?.();
    setConfig(config);
    unregisterGlobalShortcuts?.();
    refreshAppIcons();
    getDiscovery()?.updateConfig(config);
    getDiscovery()?.announce();
    sendToRenderer?.('peers-updated', { peers: [], occupiedIds: [] });
    const pub = toPublicConfig(config);
    const mainWindow = getMainWindow?.();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('config-updated', pub);
      mainWindow.webContents.send('factory-reset-done', pub);
    }
    return { ok: true, config: pub };
  });

  ipcMain.handle('get-mesh-plus-status', () => {
    const config = getConfig();
    const pub = toPublicConfig(config);
    return {
      tier: 'mesh_plus',
      active: true,
      freeTier: true,
      licenseMasked: pub.meshPlusLicenseMasked || '',
      activatedAt: config.meshPlusActivatedAt || 0,
      message: 'All former MESH+ features are free in 2.5.0 Spark',
    };
  });

  ipcMain.handle('get-trust-state', () => getAppTrustState());
}
