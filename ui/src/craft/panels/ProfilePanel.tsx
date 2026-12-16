import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  SectionSubtitle,
  Field,
  ThemedSelect,
  type CraftPanelCtx,
} from "../primitives";

const PRESENCE = [
  { value: "online", label: "Online" },
  { value: "away", label: "Away" },
  { value: "busy", label: "Busy" },
];

const STATUS_PRESETS = [
  "In game",
  "AFK",
  "Working",
  "Streaming",
  "Listening",
  "Coding",
  "Away",
];

const IDLE_OPTS = [0, 1, 2, 5, 10, 15, 30, 60, 120].map((n) => ({
  value: String(n),
  label: n === 0 ? "Off" : `${n} min`,
}));

function AvatarMount({
  blipId,
  scale,
  revision,
}: {
  blipId: number;
  scale: number;
  revision: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !blipId) return;
    let cancelled = false;
    void import("../../../../renderer/avatar.js").then(({ createAvatarElement }) => {
      if (cancelled || !ref.current) return;
      ref.current.replaceChildren(
        createAvatarElement(blipId, scale, { selfBlipId: blipId }),
      );
    });
    return () => {
      cancelled = true;
      el.replaceChildren();
    };
  }, [blipId, scale, revision]);

  return <div ref={ref} />;
}

export function ProfilePanel({ ctx }: { ctx: CraftPanelCtx }) {
  const fileId = useId();
  const [cfg, setCfg] = useState(ctx.config);
  const [name, setName] = useState(String(cfg.displayName || ""));
  const [status, setStatus] = useState(String(cfg.presenceText || cfg.customStatus || ""));
  const [idleMins, setIdleMins] = useState(String(Number(cfg.idleAwayMinutes ?? 5)));
  const [avatarRev, setAvatarRev] = useState(0);
  const blipId = Number(cfg.blipId) || 0;

  useEffect(() => {
    setCfg(ctx.config);
    setName(String(ctx.config.displayName || ""));
    setStatus(String(ctx.config.presenceText || ctx.config.customStatus || ""));
    setIdleMins(String(Number(ctx.config.idleAwayMinutes ?? 5)));
  }, [ctx.config]);

  const idleValue = IDLE_OPTS.some((o) => o.value === idleMins) ? idleMins : "5";

  const bumpAvatar = useCallback(() => setAvatarRev((n) => n + 1), []);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    ctx.refresh?.();
    return next;
  }

  async function onPresence(presenceStatus: string) {
    try {
      const { notePresenceManualChange } = await import("../../../../renderer/idle-away.js");
      notePresenceManualChange(presenceStatus);
    } catch {
      /* optional */
    }
    await patch({ presenceStatus, idleAwayActive: false });
  }

  async function onNameBlur() {
    const displayName = name.trim() || "Anonymous";
    setName(displayName);
    await patch({ displayName });
  }

  async function onStatusCommit(raw: string) {
    const presenceText = raw.trim().slice(0, 48);
    setStatus(presenceText);
    await patch({ presenceText, customStatus: presenceText });
  }

  async function onIdleChange(v: string) {
    const n = Math.max(0, Math.min(120, Number(v) || 0));
    setIdleMins(String(n));
    await patch({ idleAwayMinutes: n });
  }

  async function onUpload(file: File | undefined) {
    if (!file) return;
    try {
      const { openAvatarCropDialog } = await import("../../../../renderer/avatar-crop-dialog.js");
      const { setSelfAvatarCache } = await import("../../../../renderer/avatar.js");
      const { showAppToast } = await import("../../../../renderer/toasts.js");
      const dataUrl = await openAvatarCropDialog(file);
      if (!dataUrl) return;
      const r = (await window.blip?.saveAvatar?.(dataUrl)) as
        | { ok?: boolean; error?: string }
        | undefined;
      if (!r?.ok) throw new Error(r?.error || "save_failed");
      setSelfAvatarCache(dataUrl);
      await patch({ customAvatar: true });
      bumpAvatar();
      window.dispatchEvent(new CustomEvent("blip-avatar-changed"));
      ctx.broadcastCustomAvatar?.();
      showAppToast({ title: "Profile picture saved", durationMs: 3000 });
    } catch (e) {
      const { showAppToast } = await import("../../../../renderer/toasts.js");
      showAppToast({
        title: "Could not save picture",
        body: e instanceof Error ? e.message : String(e || ""),
        variant: "danger",
        durationMs: 4500,
      });
    }
  }

  async function onRemoveAvatar() {
    const { setSelfAvatarCache } = await import("../../../../renderer/avatar.js");
    await window.blip?.clearAvatar?.();
    setSelfAvatarCache(null);
    await patch({ customAvatar: false });
    bumpAvatar();
    window.dispatchEvent(new CustomEvent("blip-avatar-changed"));
    ctx.broadcastCustomAvatar?.();
  }

  async function onRegenAvatar() {
    const { setSelfAvatarCache, regenerateAvatar } = await import("../../../../renderer/avatar.js");
    if (cfg.customAvatar) await window.blip?.clearAvatar?.();
    setSelfAvatarCache(null);
    regenerateAvatar(blipId);
    await patch({ customAvatar: false });
    bumpAvatar();
    window.dispatchEvent(new CustomEvent("blip-avatar-changed"));
  }

  function onCopyId() {
    void navigator.clipboard.writeText(String(blipId || ""));
  }

  const presence = String(cfg.presenceStatus || "online");
  const presenceLabel =
    presence === "away" ? "Away" : presence === "busy" ? "Busy" : "Online";
  const statusLine = status.trim() ? `${presenceLabel} · ${status.trim()}` : presenceLabel;

  return (
    <SettingsPanel className="settings-panel--profile">
      <PanelTitle>Profile</PanelTitle>
      <div className="settings-profile-layout">
        <div className="settings-profile-preview-col">
          <SectionSubtitle>As others see you</SectionSubtitle>
          <div className="settings-profile-preview-mount">
            <div className="settings-profile-self-preview glass">
              <div
                className="settings-profile-self-preview__banner"
                title="Profile backgrounds will be available later."
              />
              <div className="settings-profile-self-preview__row">
                <div className="settings-profile-self-preview__avatar">
                  <AvatarMount blipId={blipId} scale={8} revision={avatarRev} />
                </div>
                <div className="settings-profile-self-preview__meta">
                  <div className="settings-profile-self-preview__name-row">
                    <span className="peer-name">{name.trim() || "Anonymous"}</span>
                    <span className="peer-id">#{blipId || "—"}</span>
                  </div>
                  <div className={`peer-pulse peer-pulse--${presence}`}>{statusLine}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-profile-editor glass">
          <SectionSubtitle>Edit</SectionSubtitle>
          <div className="settings-profile-editor-card">
            <div className="settings-profile-avatar-row">
              <div className="settings-profile-avatar-preview">
                <AvatarMount blipId={blipId} scale={4} revision={avatarRev} />
              </div>
              <div className="settings-profile-avatar-actions">
                <input
                  id={fileId}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="settings-avatar-file-input"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    void onUpload(f);
                  }}
                />
                <label htmlFor={fileId} className="btn btn-accent">
                  Upload image
                </label>
                <button type="button" className="btn btn-lang" onClick={() => void onRemoveAvatar()}>
                  Use generated avatar
                </button>
                <button type="button" className="btn btn-lang" onClick={() => void onRegenAvatar()}>
                  Regenerate avatar
                </button>
              </div>
            </div>

            <div className="settings-profile-name-presence-row">
              <Field label="Display Name">
                <input
                  className="input"
                  value={name}
                  placeholder="Enter name..."
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => void onNameBlur()}
                />
              </Field>
              <Field label="Presence">
                <ThemedSelect value={presence} options={PRESENCE} onChange={(v) => void onPresence(v)} />
              </Field>
            </div>

            <div className="settings-profile-field--full">
              <Field label="Auto Away" hint="Set presence to Away after idle time. Off disables auto-away.">
                <ThemedSelect
                  value={idleValue}
                  options={IDLE_OPTS}
                  onChange={(v) => void onIdleChange(v)}
                />
              </Field>
            </div>

            <div className="settings-profile-field--full">
              <Field label="Custom status" hint="Pick a preset or type your own.">
                <ThemedSelect
                  value={STATUS_PRESETS.includes(status) ? status : ""}
                  options={[
                    { value: "", label: status.trim() && !STATUS_PRESETS.includes(status) ? `Custom: ${status}` : "Custom / clear" },
                    ...STATUS_PRESETS.map((s) => ({ value: s, label: s })),
                  ]}
                  onChange={(v) => {
                    setStatus(v);
                    void onStatusCommit(v);
                  }}
                />
                <input
                  className="input settings-status-input"
                  maxLength={48}
                  placeholder="In game, AFK…"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  onBlur={() => void onStatusCommit(status)}
                />
              </Field>
            </div>

            <div className="settings-id-row">
              <span>Your BLIP ID: {blipId || "—"}</span>
              <button type="button" className="btn btn-lang" onClick={onCopyId}>
                Copy ID
              </button>
              <button type="button" className="btn btn-accent" onClick={() => ctx.onChangeId?.()}>
                Change ID
              </button>
            </div>
          </div>
        </div>
      </div>
    </SettingsPanel>
  );
}
