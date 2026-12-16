use crate::config::{BLIP_ID_MAX, BLIP_ID_MIN};
use crate::state::AppState;
use serde::Deserialize;
use serde_json::{json, Value};
use std::sync::atomic::{AtomicBool, AtomicU8, Ordering};
use std::sync::Mutex;
use std::time::Instant;
use tauri::{AppHandle, Emitter, Manager, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

pub const CALL_WINDOW_LABEL: &str = "call";

#[derive(Default)]
pub struct CallHub {
    ready: AtomicBool,
    active: AtomicBool,
    peer_id: AtomicU8,
    pending: Mutex<Vec<(String, Value)>>,
}

impl CallHub {
    pub fn is_active(&self) -> bool {
        self.active.load(Ordering::SeqCst)
    }

    pub fn peer_id(&self) -> Option<u8> {
        let id = self.peer_id.load(Ordering::SeqCst);
        if id == 0 {
            None
        } else {
            Some(id)
        }
    }

    pub fn set_active(&self, peer: Option<u8>) {
        match peer {
            Some(id) => {
                self.peer_id.store(id, Ordering::SeqCst);
                self.active.store(true, Ordering::SeqCst);
            }
            None => {
                self.peer_id.store(0, Ordering::SeqCst);
                self.active.store(false, Ordering::SeqCst);
            }
        }
    }

    pub fn mark_ready(&self, ready: bool) {
        self.ready.store(ready, Ordering::SeqCst);
        if !ready {
            if let Ok(mut q) = self.pending.lock() {
                q.clear();
            }
        }
    }

    pub fn is_ready(&self) -> bool {
        self.ready.load(Ordering::SeqCst)
    }

    pub fn enqueue_or_emit(&self, app: &AppHandle, event: &str, payload: Value) {
        if self.is_ready() {
            if let Some(w) = app.get_webview_window(CALL_WINDOW_LABEL) {
                let _ = w.emit(event, &payload);
                return;
            }
        }
        if let Ok(mut q) = self.pending.lock() {
            q.push((event.to_string(), payload));
        }
    }

    pub fn flush(&self, app: &AppHandle) {
        let queued = if let Ok(mut q) = self.pending.lock() {
            std::mem::take(&mut *q)
        } else {
            Vec::new()
        };
        if let Some(w) = app.get_webview_window(CALL_WINDOW_LABEL) {
            for (event, payload) in queued {
                let _ = w.emit(&event, &payload);
            }
        }
    }

    pub fn clear_session(&self) {
        self.set_active(None);
        self.mark_ready(false);
    }
}

fn call_url() -> WebviewUrl {
    WebviewUrl::App("call-window.html".into())
}

pub fn ensure_call_window(app: &AppHandle) -> Result<WebviewWindow, String> {
    if let Some(existing) = app.get_webview_window(CALL_WINDOW_LABEL) {
        let _ = existing.show();
        let _ = existing.set_focus();
        return Ok(existing);
    }

    let hub = app.state::<AppState>().calls.clone();
    hub.mark_ready(false);

    let window = WebviewWindowBuilder::new(app, CALL_WINDOW_LABEL, call_url())
        .title("BLIP Call")
        .inner_size(960.0, 640.0)
        .min_inner_size(720.0, 480.0)
        .resizable(true)
        .decorations(false)
        .visible(true)
        .focused(true)
        .build()
        .map_err(|e| e.to_string())?;

    let hub_close = hub.clone();
    let label = CALL_WINDOW_LABEL.to_string();
    window.on_window_event(move |event| {
        if let tauri::WindowEvent::Destroyed = event {
            hub_close.clear_session();
            let _ = label.as_str();
        }
    });

    Ok(window)
}

async fn warm_peer(state: &AppState, blip_id: u8) -> Result<(), String> {
    let peer = state
        .discovery
        .get_peer(blip_id)
        .await
        .ok_or_else(|| format!("peer {blip_id} not found"))?;
    state.mesh.clone().ensure_session(peer).await?;
    Ok(())
}

async fn send_call_payload(
    state: &AppState,
    mut payload: Value,
) -> Result<Value, String> {
    let ty = payload
        .get("type")
        .and_then(|t| t.as_str())
        .unwrap_or("")
        .to_string();
    if !crate::net::tcp_mesh::is_allowed_type(&ty) {
        return Err(format!("message type not allowed: {ty}"));
    }
    let to = payload
        .get("to")
        .and_then(|t| t.as_u64())
        .map(|n| n as u8)
        .ok_or_else(|| "missing to".to_string())?;
    if !(BLIP_ID_MIN..=BLIP_ID_MAX).contains(&to) {
        return Err("invalid peer id".into());
    }
    let peer = state
        .discovery
        .get_peer(to)
        .await
        .ok_or_else(|| format!("peer {to} not found"))?;
    if let Some(obj) = payload.as_object_mut() {
        obj.insert("from".into(), json!(state.config.read().await.blip_id));
    }
    state.mesh.clone().ensure_and_send(peer, payload).await?;
    Ok(json!({ "ok": true, "to": to }))
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OpenCallOutgoingReq {
    pub peer_id: u8,
    #[serde(default)]
    pub video: bool,
}

#[tauri::command]
pub async fn open_call_outgoing(
    app: AppHandle,
    state: State<'_, AppState>,
    req: OpenCallOutgoingReq,
) -> Result<Value, String> {
    let peer_id = req.peer_id;
    if !(BLIP_ID_MIN..=BLIP_ID_MAX).contains(&peer_id) {
        return Err("invalid peer id".into());
    }
    let local = state.config.read().await.blip_id;
    if peer_id == local {
        return Err("cannot call self".into());
    }
    if state.config.read().await.blocked_peer_ids.contains(&peer_id) {
        return Err("peer blocked".into());
    }
    if state.discovery.get_peer(peer_id).await.is_none() {
        return Err("peer not found".into());
    }

    let t0 = Instant::now();
    warm_peer(&state, peer_id).await?;

    state.calls.set_active(Some(peer_id));
    ensure_call_window(&app)?;
    state.calls.enqueue_or_emit(
        &app,
        "call-outgoing",
        json!({
            "peerId": peer_id,
            "video": req.video,
        }),
    );

    Ok(json!({
        "ok": true,
        "peerId": peer_id,
        "readyMs": t0.elapsed().as_millis() as u64,
    }))
}

#[tauri::command]
pub async fn close_call_window(app: AppHandle, state: State<'_, AppState>) -> Result<Value, String> {
    state.calls.clear_session();
    if let Some(w) = app.get_webview_window(CALL_WINDOW_LABEL) {
        let _ = w.close();
    }
    Ok(json!({ "ok": true }))
}

#[tauri::command]
pub async fn report_call_window_ready(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Value, String> {
    state.calls.mark_ready(true);
    state.calls.flush(&app);
    Ok(json!({ "ok": true }))
}

#[tauri::command]
pub async fn is_voice_call_active(state: State<'_, AppState>) -> Result<bool, String> {
    Ok(state.calls.is_active())
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CallSignalPayload {
    pub to: u8,
    #[serde(default)]
    pub sdp: Option<Value>,
    #[serde(default)]
    pub candidate: Option<Value>,
    #[serde(default)]
    pub video: Option<bool>,
    #[serde(default)]
    pub muted: Option<bool>,
    #[serde(default)]
    pub deafened: Option<bool>,
    #[serde(default)]
    pub video_enabled: Option<bool>,
    #[serde(default)]
    pub screen_sharing: Option<bool>,
}

#[tauri::command]
pub async fn initiate_call(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    warm_peer(&state, payload.to).await?;
    state.calls.set_active(Some(payload.to));
    send_call_payload(
        &state,
        json!({
            "type": "call-offer",
            "to": payload.to,
            "sdp": payload.sdp,
            "video": payload.video.unwrap_or(true),
        }),
    )
    .await
}

#[tauri::command]
pub async fn call_accept(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    state.calls.set_active(Some(payload.to));
    send_call_payload(
        &state,
        json!({
            "type": "call-answer",
            "to": payload.to,
            "sdp": payload.sdp,
        }),
    )
    .await
}

#[tauri::command]
pub async fn call_reject(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    let res = send_call_payload(
        &state,
        json!({
            "type": "call-reject",
            "to": payload.to,
        }),
    )
    .await;
    if state.calls.peer_id() == Some(payload.to) {
        state.calls.set_active(None);
    }
    res
}

#[tauri::command]
pub async fn call_candidate(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    send_call_payload(
        &state,
        json!({
            "type": "call-candidate",
            "to": payload.to,
            "candidate": payload.candidate,
        }),
    )
    .await
}

#[tauri::command]
pub async fn call_hangup(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    let res = send_call_payload(
        &state,
        json!({
            "type": "call-hangup",
            "to": payload.to,
        }),
    )
    .await;
    state.calls.set_active(None);
    res
}

#[tauri::command]
pub async fn call_state(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    send_call_payload(
        &state,
        json!({
            "type": "call-state",
            "to": payload.to,
            "muted": payload.muted.unwrap_or(false),
            "deafened": payload.deafened.unwrap_or(false),
            "videoEnabled": payload.video_enabled.unwrap_or(false),
            "screenSharing": payload.screen_sharing.unwrap_or(false),
        }),
    )
    .await
}

#[tauri::command]
pub async fn call_renegotiate(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    send_call_payload(
        &state,
        json!({
            "type": "call-renegotiate",
            "to": payload.to,
            "sdp": payload.sdp,
        }),
    )
    .await
}

#[tauri::command]
pub async fn call_renegotiate_answer(
    state: State<'_, AppState>,
    payload: CallSignalPayload,
) -> Result<Value, String> {
    send_call_payload(
        &state,
        json!({
            "type": "call-renegotiate-answer",
            "to": payload.to,
            "sdp": payload.sdp,
        }),
    )
    .await
}

#[tauri::command]
pub async fn report_call_local_state(
    app: AppHandle,
    payload: Value,
) -> Result<Value, String> {
    let _ = app.emit("call-local-state", &payload);
    Ok(json!({ "ok": true }))
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MissedCallPayload {
    pub peer_id: u8,
    #[serde(default)]
    pub reason: Option<String>,
    #[serde(default)]
    pub video: Option<bool>,
}

#[tauri::command]
pub async fn report_missed_call(
    app: AppHandle,
    payload: MissedCallPayload,
) -> Result<Value, String> {
    let _ = app.emit(
        "missed-call",
        json!({
            "peerId": payload.peer_id,
            "reason": payload.reason.unwrap_or_else(|| "missed".into()),
            "video": payload.video.unwrap_or(false),
        }),
    );
    Ok(json!({ "ok": true }))
}

#[tauri::command]
pub async fn call_window_toggle_fullscreen(app: AppHandle) -> Result<bool, String> {
    let w = app
        .get_webview_window(CALL_WINDOW_LABEL)
        .ok_or_else(|| "call window not open".to_string())?;
    let fs = w.is_fullscreen().map_err(|e| e.to_string())?;
    w.set_fullscreen(!fs).map_err(|e| e.to_string())?;
    Ok(!fs)
}

#[tauri::command]
pub async fn call_window_is_fullscreen(app: AppHandle) -> Result<bool, String> {
    let w = app
        .get_webview_window(CALL_WINDOW_LABEL)
        .ok_or_else(|| "call window not open".to_string())?;
    w.is_fullscreen().map_err(|e| e.to_string())
}

/// Route inbound mesh call signalling into the call window.
pub fn route_inbound_call(app: &AppHandle, msg: &Value) -> bool {
    let ty = msg.get("type").and_then(|t| t.as_str()).unwrap_or("");
    let Some(hub) = app.try_state::<AppState>().map(|s| s.calls.clone()) else {
        return false;
    };

    match ty {
        "call-offer" => {
            let from = msg
                .get("from")
                .and_then(|v| v.as_u64())
                .map(|n| n as u8)
                .unwrap_or(0);
            if from == 0 {
                return true;
            }
            hub.set_active(Some(from));
            if let Err(err) = ensure_call_window(app) {
                tracing::warn!("open call window for incoming: {err}");
                return true;
            }
            hub.enqueue_or_emit(app, "incoming-call", msg.clone());
            true
        }
        "call-answer" => {
            hub.enqueue_or_emit(app, "call-answer", msg.clone());
            true
        }
        "call-candidate" => {
            hub.enqueue_or_emit(app, "call-candidate", msg.clone());
            true
        }
        "call-reject" => {
            hub.enqueue_or_emit(app, "call-rejected", msg.clone());
            if hub.peer_id()
                == msg
                    .get("from")
                    .and_then(|v| v.as_u64())
                    .map(|n| n as u8)
            {
                hub.set_active(None);
            }
            true
        }
        "call-hangup" => {
            hub.enqueue_or_emit(app, "call-ended", msg.clone());
            hub.set_active(None);
            true
        }
        "call-state" => {
            hub.enqueue_or_emit(app, "call-state", msg.clone());
            true
        }
        "call-renegotiate" => {
            hub.enqueue_or_emit(app, "call-renegotiate", msg.clone());
            true
        }
        "call-renegotiate-answer" => {
            hub.enqueue_or_emit(app, "call-renegotiate-answer", msg.clone());
            true
        }
        _ => false,
    }
}
