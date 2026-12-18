import { t } from './i18n.js';
import { groupDisplayName, getGroup, saveGroup, getVoiceChannels } from './groups.js';
import { leaveGroup } from './groups-wire.js';
import { joinVoiceChannel } from './voice-channel.js';
import { isFavorite, toggleFavorite } from './peer-favorites.js';
import { isBlocked, blockPeer, unblockPeer } from './peer-trust.js';
import { formatPeerDisplayName } from './peer-labels.js';
import { openGroupCreateDialog } from './group-create-dialog.js';
import { openConfirmDialog } from './confirm-dialog.js';
import { showAppToast } from '../shared/toasts.js';

export function createContextMenus(deps) {
  const {
    getState,
    getApi,
    findPeerByBlipId,
    normalizeBlipId,
    renderView,
    openGroupChat,
    closeGroupChatUi,
    openPeerProfileFromUi,
    openChat,
    openCallOutgoing,
    promptMeshLabel,
    runPeerPing,
    createGroupFromUi,
  } = deps;

  function peerForContextMenu(peerOrId) {
    if (peerOrId && typeof peerOrId === 'object' && peerOrId.blipId != null) {
      const live = findPeerByBlipId(peerOrId.blipId);
      return live
        ? { ...live, ...peerOrId, blipId: normalizeBlipId(peerOrId.blipId) }
        : peerOrId;
    }
    const id = normalizeBlipId(peerOrId);
    if (id == null) {
      return {
        blipId: 0,
        displayName: '?',
        online: false,
        presence: 'offline',
        presenceText: '',
        hasProfileGif: false,
      };
    }
    const found = findPeerByBlipId(id);
    if (found) return found;
    return {
      blipId: id,
      displayName: formatPeerDisplayName(null, id),
      online: false,
      presence: 'offline',
      presenceText: '',
      hasProfileGif: false,
    };
  }

  function placeMenu(menu, e) {
    document.body.appendChild(menu);
    const pad = 8;
    const rect = menu.getBoundingClientRect();
    let left = e.clientX;
    let top = e.clientY;
    if (left + rect.width > window.innerWidth - pad) {
      left = Math.max(pad, window.innerWidth - rect.width - pad);
    }
    if (top + rect.height > window.innerHeight - pad) {
      top = Math.max(pad, window.innerHeight - rect.height - pad);
    }
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function bindCloseSoon(menu) {
    const close = () => menu.remove();
    setTimeout(() => document.addEventListener('click', close, { once: true }), 0);
  }

  function showGroupContextMenu(e, group) {
    const state = getState();
    const api = getApi();
    const menu = document.createElement('div');
    menu.className = 'context-menu glass';

    function bindItem(btn, handler) {
      btn.addEventListener('mousedown', (ev) => ev.stopPropagation());
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        menu.remove();
        handler();
      });
    }

    const openItem = document.createElement('button');
    openItem.type = 'button';
    openItem.textContent = t('group.menu_open');
    bindItem(openItem, () => openGroupChat(group.id));

    const renameItem = document.createElement('button');
    renameItem.type = 'button';
    renameItem.textContent = t('group.menu_rename');
    bindItem(renameItem, () => {
      const val = prompt(t('group.rename_prompt'), group.name || groupDisplayName(group));
      if (val === null) return;
      const trimmed = val.trim();
      group.name = trimmed || undefined;
      saveGroup(group);
      state.groupChatViews.get(group.id)?.updateGroup?.(getGroup(group.id));
      if (state.view === 'chat') renderView('chat');
      showAppToast({ title: t('group.rename_done'), durationMs: 2800 });
    });

    const callItem = document.createElement('button');
    callItem.type = 'button';
    callItem.textContent = t('group.call');
    bindItem(callItem, () => {
      openGroupChat(group.id);
      const vch = getVoiceChannels(group)[0];
      if (vch) void joinVoiceChannel(group.id, vch.id, api, state.config);
    });

    const leaveItem = document.createElement('button');
    leaveItem.type = 'button';
    leaveItem.textContent = t('group.menu_leave');
    bindItem(leaveItem, async () => {
      const ok = await openConfirmDialog({
        title: t('group.leave_confirm_title'),
        body: t('group.leave_confirm_body').replace('{name}', groupDisplayName(group)),
        confirmLabel: t('group.menu_leave'),
      });
      if (!ok) return;
      try {
        const res = await leaveGroup(api, state.config, group.id, state.peers);
        if (!res?.ok) {
          showAppToast({
            title: t('group.leave_failed'),
            body: t(`group.err_${res?.error || 'unknown'}`),
            variant: 'danger',
            durationMs: 5000,
          });
          return;
        }
        closeGroupChatUi(group.id);
        if (state.view === 'chat') renderView('chat');
      } catch (err) {
        console.error('[group] leave:', err);
        showAppToast({
          title: t('group.leave_failed'),
          body: err?.message || String(err),
          variant: 'danger',
          durationMs: 5000,
        });
      }
    });

    menu.appendChild(openItem);
    menu.appendChild(renameItem);
    menu.appendChild(callItem);
    menu.appendChild(leaveItem);
    placeMenu(menu, e);
    bindCloseSoon(menu);
  }

  function showPeerContextMenu(e, peerOrId, options = {}) {
    const state = getState();
    const api = getApi();
    const peer = peerForContextMenu(peerOrId);
    const menu = document.createElement('div');
    menu.className = 'context-menu glass';

    function bindItem(btn, handler) {
      btn.addEventListener('mousedown', (ev) => ev.stopPropagation());
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        menu.remove();
        handler();
      });
    }

    const profileItem = document.createElement('button');
    profileItem.type = 'button';
    profileItem.dataset.i18n = 'peers.profile';
    profileItem.textContent = t('peers.profile');
    bindItem(profileItem, () => openPeerProfileFromUi(peer));

    const msgItem = document.createElement('button');
    msgItem.type = 'button';
    msgItem.textContent = t('dial.message');
    bindItem(msgItem, () => openChat(peer.blipId));

    const callItem = document.createElement('button');
    callItem.type = 'button';
    callItem.textContent = t('dial.call');
    bindItem(callItem, () => {
      if (peer.online) openCallOutgoing(peer.blipId, false);
    });

    const labelItem = document.createElement('button');
    labelItem.type = 'button';
    labelItem.textContent = t('peers.mesh_label');
    bindItem(labelItem, () => {
      void promptMeshLabel(peer);
    });

    const pingItem = document.createElement('button');
    pingItem.type = 'button';
    pingItem.textContent = t('peers.ping');
    bindItem(pingItem, () => {
      void runPeerPing(peer);
    });

    const copyIdItem = document.createElement('button');
    copyIdItem.type = 'button';
    copyIdItem.textContent = t('peers.copy_id');
    bindItem(copyIdItem, () => {
      void navigator.clipboard.writeText(String(peer.blipId));
      showAppToast({ title: t('peers.copy_id_done'), durationMs: 2500 });
    });

    const groupItem = document.createElement('button');
    groupItem.type = 'button';
    groupItem.textContent = t('group.create_menu');
    bindItem(groupItem, () => {
      void (async () => {
        const result = await openGroupCreateDialog({
          selfId: state.config.blipId,
          peers: state.peers,
          seedPeerId: peer.blipId,
        });
        if (!result) return;
        const g = await createGroupFromUi(api, state.config, result.memberIds, result.name);
        if (!g) return;
        openGroupChat(g.id);
      })();
    });

    const favItem = document.createElement('button');
    favItem.type = 'button';
    favItem.textContent = isFavorite(peer.blipId) ? t('peers.unfavorite') : t('peers.favorite');
    bindItem(favItem, () => {
      const nowFav = toggleFavorite(peer.blipId);
      showAppToast({
        title: nowFav ? t('peers.favorite_added') : t('peers.favorite_removed'),
        durationMs: 2500,
      });
      if (state.view === 'peers') renderView('peers');
      if (state.view === 'chat' && !state.activePeer) renderView('chat');
    });

    const blockItem = document.createElement('button');
    blockItem.type = 'button';
    blockItem.textContent = isBlocked(peer.blipId) ? t('peers.unblock') : t('peers.block');
    bindItem(blockItem, () => {
      if (isBlocked(peer.blipId)) {
        unblockPeer(peer.blipId);
        showAppToast({ title: t('peers.unblock_done'), durationMs: 3000 });
      } else {
        blockPeer(peer.blipId);
        showAppToast({ title: t('peers.block_done'), durationMs: 3000 });
      }
      if (state.view === 'peers') renderView('peers');
    });

    menu.addEventListener('mousedown', (ev) => ev.stopPropagation());
    menu.addEventListener('click', (ev) => ev.stopPropagation());

    menu.appendChild(profileItem);
    if (!options.hideMessage) menu.appendChild(msgItem);
    menu.appendChild(callItem);
    menu.appendChild(labelItem);
    menu.appendChild(pingItem);
    menu.appendChild(copyIdItem);
    menu.appendChild(groupItem);
    menu.appendChild(favItem);
    menu.appendChild(blockItem);
    placeMenu(menu, e);
    bindCloseSoon(menu);
  }

  function showViewContextMenu(e) {
    if (e.target.closest('.context-menu')) return;
    if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;

    const state = getState();
    const api = getApi();
    document.querySelectorAll('.context-menu').forEach((el) => el.remove());
    const menu = document.createElement('div');
    menu.className = 'context-menu glass';

    function add(label, handler, disabled = false) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.disabled = !!disabled;
      btn.addEventListener('mousedown', (ev) => ev.stopPropagation());
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        menu.remove();
        handler();
      });
      menu.appendChild(btn);
    }

    function sep() {
      const el = document.createElement('div');
      el.className = 'context-menu__sep';
      menu.appendChild(el);
    }

    add('Dial', () => renderView('dial'));
    add('Peers', () => renderView('peers'));
    add('Chat', () => renderView('chat'));
    add('Settings', () => {
      state.settingsSection = null;
      renderView('settings');
    });

    if (state.view === 'dial') {
      sep();
      add('Copy my ID', () => {
        void navigator.clipboard.writeText(String(state.config?.blipId ?? ''));
        showAppToast({ title: t('settings.copy_id'), durationMs: 2500 });
      });
      add('Change ID', () => renderView('grid'));
      add('Open peers', () => renderView('peers'));
    }

    if (state.view === 'peers') {
      sep();
      add('Refresh peers', () => renderView('peers'));
      add('New group', () => {
        void (async () => {
          const result = await openGroupCreateDialog({
            selfId: state.config?.blipId,
            peers: state.peers || [],
          });
          if (!result) return;
          const g = await createGroupFromUi(
            api,
            state.config,
            result.memberIds,
            result.name,
          );
          if (g) openGroupChat(g.id);
        })();
      });
      add('Dial', () => renderView('dial'));
    }

    if (state.view === 'chat') {
      sep();
      if (state.activePeer) {
        add('Close chat', () => {
          state.activePeer = null;
          state.activeGroup = null;
          renderView('chat');
        });
        add('Peer profile', () => openPeerProfileFromUi(state.activePeer));
        add('Call', () => openCallOutgoing(state.activePeer, false));
      } else if (state.activeGroup) {
        add('Close group', () => {
          state.activeGroup = null;
          renderView('chat');
        });
      } else {
        add('Open dial', () => renderView('dial'));
        add('Open peers', () => renderView('peers'));
      }
    }

    if (state.view === 'settings') {
      sep();
      add('Profile', () => {
        state.settingsSection = 'profile';
        renderView('settings');
      });
      add('Appearance', () => {
        state.settingsSection = 'appearance';
        renderView('settings');
      });
      add('Network', () => {
        state.settingsSection = 'network';
        renderView('settings');
      });
      add('Sound', () => {
        state.settingsSection = 'sound';
        renderView('settings');
      });
      add('Settings home', () => {
        state.settingsSection = null;
        renderView('settings');
      });
    }

    if (state.view === 'profile') {
      sep();
      add('Back to peers', () => renderView('peers'));
      add('Message', () => {
        if (state.profilePeerId != null) openChat(state.profilePeerId);
      });
    }

    if (state.view === 'grid') {
      sep();
      add('Cancel', () => renderView('dial'));
    }

    placeMenu(menu, e);
    bindCloseSoon(menu);
  }

  return {
    peerForContextMenu,
    showGroupContextMenu,
    showPeerContextMenu,
    showViewContextMenu,
  };
}
