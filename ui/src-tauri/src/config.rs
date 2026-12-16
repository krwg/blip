use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

pub const BLIP_ID_MIN: u8 = 1;
pub const BLIP_ID_MAX: u8 = 64;
pub const DEFAULT_UDP_PORT: u16 = 42069;
pub const DEFAULT_TCP_PORT: u16 = 42070;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlipConfig {
    pub blip_id: u8,
    pub display_name: String,
    pub language: String,
    pub presence_status: String,
    pub custom_status: String,
    pub theme: String,
    pub animated_bg_id: String,
    pub ui_sound_pack: String,
    pub ui_melody_pack: String,
    pub ui_sounds_enabled: bool,
    pub ui_sounds_volume: f32,
    #[serde(default = "default_one")]
    pub notify_sounds_volume: f32,
    #[serde(default = "default_one")]
    pub call_sounds_volume: f32,
    pub global_shortcuts_enabled: bool,
    pub close_to_tray: bool,
    pub launch_at_login: bool,
    pub max_file_transfer_gb: u32,
    pub blocked_peer_ids: Vec<u8>,
    pub trusted_peer_ids: Vec<u8>,
    pub known_peer_keys: HashMap<String, String>,
    pub mesh_public_key: Option<String>,
    pub mesh_private_key: Option<String>,
    pub accent_custom_hex: Option<String>,
    pub profile_gif_active_id: Option<String>,
    pub has_profile_gif: bool,
    pub app_icon_variant: String,
    pub clipboard_sync_mode: String,
    pub udp_port: u16,
    pub tcp_port: u16,
    #[serde(default = "default_ui_skin")]
    pub ui_skin: String,
    #[serde(default = "default_window_control_style")]
    pub window_control_style: String,
    #[serde(default = "default_stream_quality")]
    pub stream_quality: String,
    #[serde(default = "default_stream_quality")]
    pub fullscreen_quality: String,
    #[serde(default)]
    pub audio_input_device_id: String,
    #[serde(default)]
    pub audio_output_device_id: String,
    #[serde(default)]
    pub push_to_talk_enabled: bool,
    #[serde(default = "default_true")]
    pub allow_unencrypted_mesh: bool,
    #[serde(default)]
    pub ice_enabled: bool,
    #[serde(default = "default_transfer_speed")]
    pub file_transfer_speed: String,
    #[serde(default = "default_true")]
    pub desktop_notifications: bool,
    #[serde(default = "default_true")]
    pub desktop_call_notifications: bool,
    #[serde(default)]
    pub do_not_disturb: bool,
    #[serde(default = "default_toast_sec")]
    pub toast_duration_sec: u32,
    #[serde(default = "default_idle_away")]
    pub idle_away_minutes: u32,
    #[serde(default = "default_true")]
    pub ui_motion: bool,
    #[serde(default)]
    pub reduce_motion: bool,
    #[serde(default = "default_one")]
    pub nest_glass_strength: f32,
    #[serde(default = "default_one")]
    pub nest_radius_scale: f32,
    #[serde(default)]
    pub developer_mode: bool,
}

fn default_true() -> bool {
    true
}
fn default_one() -> f32 {
    1.0
}
fn default_ui_skin() -> String {
    "pixel".into()
}
fn default_window_control_style() -> String {
    "auto".into()
}
fn default_toast_sec() -> u32 {
    9
}
fn default_idle_away() -> u32 {
    5
}
fn default_stream_quality() -> String {
    "max".into()
}
fn default_transfer_speed() -> String {
    "normal".into()
}

impl Default for BlipConfig {
    fn default() -> Self {
        Self {
            blip_id: 1,
            display_name: "Operator".into(),
            language: "en".into(),
            presence_status: "online".into(),
            custom_status: String::new(),
            theme: "dark".into(),
            animated_bg_id: "none".into(),
            ui_sound_pack: "signal".into(),
            ui_melody_pack: "nest".into(),
            ui_sounds_enabled: true,
            ui_sounds_volume: 0.7,
            notify_sounds_volume: 1.0,
            call_sounds_volume: 1.0,
            global_shortcuts_enabled: true,
            close_to_tray: true,
            launch_at_login: false,
            max_file_transfer_gb: 10,
            blocked_peer_ids: vec![],
            trusted_peer_ids: vec![],
            known_peer_keys: HashMap::new(),
            mesh_public_key: None,
            mesh_private_key: None,
            accent_custom_hex: None,
            profile_gif_active_id: None,
            has_profile_gif: false,
            app_icon_variant: "default".into(),
            clipboard_sync_mode: "off".into(),
            udp_port: DEFAULT_UDP_PORT,
            tcp_port: DEFAULT_TCP_PORT,
            ui_skin: "pixel".into(),
            window_control_style: "auto".into(),
            stream_quality: "max".into(),
            fullscreen_quality: "max".into(),
            audio_input_device_id: String::new(),
            audio_output_device_id: String::new(),
            push_to_talk_enabled: false,
            allow_unencrypted_mesh: true,
            ice_enabled: false,
            file_transfer_speed: "normal".into(),
            desktop_notifications: true,
            desktop_call_notifications: true,
            do_not_disturb: false,
            toast_duration_sec: 9,
            idle_away_minutes: 5,
            ui_motion: true,
            reduce_motion: false,
            nest_glass_strength: 1.0,
            nest_radius_scale: 1.0,
            developer_mode: false,
        }
    }
}

impl BlipConfig {
    pub fn sanitize(&mut self) {
        if self.blip_id < BLIP_ID_MIN || self.blip_id > BLIP_ID_MAX {
            self.blip_id = BLIP_ID_MIN;
        }
        if self.udp_port == 0 {
            self.udp_port = DEFAULT_UDP_PORT;
        }
        if self.tcp_port == 0 {
            self.tcp_port = DEFAULT_TCP_PORT;
        }
        if self.max_file_transfer_gb < 1 {
            self.max_file_transfer_gb = 1;
        }
        if self.max_file_transfer_gb > 100 {
            self.max_file_transfer_gb = 100;
        }
        self.language = "en".into();
        self.ui_sound_pack = "signal".into();
        self.ui_melody_pack = "nest".into();
        self.animated_bg_id = "none".into();
        self.accent_custom_hex = None;
        if self.ui_skin != "nest" {
            self.ui_skin = "pixel".into();
        }
        if self.window_control_style != "windows" && self.window_control_style != "mac" {
            self.window_control_style = "auto".into();
        }
        if self.theme != "light" && self.theme != "dark" && self.theme != "auto" {
            self.theme = "dark".into();
        }
        if self.stream_quality.is_empty() {
            self.stream_quality = "max".into();
        }
        if self.fullscreen_quality.is_empty() {
            self.fullscreen_quality = "max".into();
        }
        if self.file_transfer_speed != "slow"
            && self.file_transfer_speed != "fast"
            && self.file_transfer_speed != "normal"
        {
            self.file_transfer_speed = "normal".into();
        }
        self.ui_sounds_volume = self.ui_sounds_volume.clamp(0.0, 1.0);
        self.notify_sounds_volume = self.notify_sounds_volume.clamp(0.0, 1.0);
        self.call_sounds_volume = self.call_sounds_volume.clamp(0.0, 1.0);
        self.nest_glass_strength = self.nest_glass_strength.clamp(0.6, 1.4);
        self.nest_radius_scale = self.nest_radius_scale.clamp(0.75, 1.35);
        self.toast_duration_sec = self.toast_duration_sec.clamp(2, 60);
        self.idle_away_minutes = self.idle_away_minutes.min(120);
    }
}

pub fn config_path(app_data: &Path) -> PathBuf {
    app_data.join("blip-config.json")
}

pub fn load_config(app_data: &Path) -> BlipConfig {
    let path = config_path(app_data);
    let mut cfg = if path.exists() {
        match fs::read_to_string(&path) {
            Ok(raw) => serde_json::from_str(&raw).unwrap_or_default(),
            Err(_) => BlipConfig::default(),
        }
    } else {
        BlipConfig::default()
    };
    cfg.sanitize();
    cfg
}

pub fn save_config(app_data: &Path, cfg: &BlipConfig) -> Result<(), String> {
    fs::create_dir_all(app_data).map_err(|e| e.to_string())?;
    let path = config_path(app_data);
    let raw = serde_json::to_string_pretty(cfg).map_err(|e| e.to_string())?;
    fs::write(path, raw).map_err(|e| e.to_string())
}

pub fn factory_reset(app_data: &Path) -> Result<BlipConfig, String> {
    use crate::identity::ensure_mesh_keys;
    let mut fresh = BlipConfig::default();
    ensure_mesh_keys(&mut fresh);
    fresh.sanitize();
    save_config(app_data, &fresh)?;
    for name in ["avatar.png", "profile-gifs", "incoming-files", "chat-export"] {
        let p = app_data.join(name);
        if p.is_dir() {
            let _ = fs::remove_dir_all(&p);
        } else if p.is_file() {
            let _ = fs::remove_file(&p);
        }
    }
    Ok(fresh)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_id_in_range() {
        let c = BlipConfig::default();
        assert!(c.blip_id >= BLIP_ID_MIN && c.blip_id <= BLIP_ID_MAX);
    }
}
