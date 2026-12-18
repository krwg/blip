use crate::config::BlipConfig;
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use ed25519_dalek::{Signature, Signer, SigningKey, Verifier, VerifyingKey};
use rand::rngs::OsRng;
use serde_json::Value;

/// Ensure durable Ed25519 mesh identity exists (LAN trust-on-first-use).
pub fn ensure_mesh_keys(cfg: &mut BlipConfig) {
    if cfg.mesh_public_key.is_some() && cfg.mesh_private_key.is_some() {
        return;
    }
    let signing = SigningKey::generate(&mut OsRng);
    let verifying: VerifyingKey = signing.verifying_key();
    cfg.mesh_private_key = Some(hex::encode(signing.to_bytes()));
    cfg.mesh_public_key = Some(hex::encode(verifying.as_bytes()));
}

pub fn peer_key_known(cfg: &BlipConfig, peer_id: u8) -> bool {
    cfg.known_peer_keys.contains_key(&peer_id.to_string())
}

/// Canonical bytes signed in mesh-handshake / mesh-handshake-ack (meshProto 3+).
pub fn handshake_sign_message(from: u8, mesh_public_key: &str) -> String {
    format!("blip-hs-v3|{from}|{mesh_public_key}")
}

/// Electron Morse canonical (meshProto 1 / plaintext legacy, no ECDH).
pub fn electron_handshake_canonical_v1(
    from: u8,
    ts: u64,
    nonce: &str,
    mesh_pubkey: &str,
) -> String {
    format!("blip-handshake-v1|{from}|{ts}|{nonce}|{mesh_pubkey}")
}

/// Pick pubkey from Rust (`meshPublicKey`) or Electron (`meshPubkey`) aliases.
pub fn pick_mesh_pubkey(msg: &Value) -> String {
    msg.get("meshPublicKey")
        .and_then(|x| x.as_str())
        .or_else(|| msg.get("meshPubkey").and_then(|x| x.as_str()))
        .unwrap_or("")
        .to_string()
}

/// Pick signature from Rust (`meshSignature`) or Electron (`sig`) aliases.
pub fn pick_mesh_signature(msg: &Value) -> String {
    msg.get("meshSignature")
        .and_then(|x| x.as_str())
        .or_else(|| msg.get("sig").and_then(|x| x.as_str()))
        .unwrap_or("")
        .to_string()
}

fn signing_key_from_hex(hex_key: &str) -> Option<SigningKey> {
    let bytes = hex::decode(hex_key).ok()?;
    let arr: [u8; 32] = bytes.try_into().ok()?;
    Some(SigningKey::from_bytes(&arr))
}

fn verifying_key_from_hex(hex_key: &str) -> Option<VerifyingKey> {
    let bytes = hex::decode(hex_key).ok()?;
    let arr: [u8; 32] = bytes.try_into().ok()?;
    VerifyingKey::from_bytes(&arr).ok()
}

/// Electron exports Ed25519 as SPKI DER base64; raw key is the trailing 32 bytes.
fn verifying_key_from_spki_b64(b64: &str) -> Option<VerifyingKey> {
    let der = B64.decode(b64.trim()).ok()?;
    if der.len() < 32 {
        return None;
    }
    let raw: [u8; 32] = der[der.len() - 32..].try_into().ok()?;
    VerifyingKey::from_bytes(&raw).ok()
}

fn signature_from_hex_or_b64(sig: &str) -> Option<Signature> {
    if let Ok(bytes) = hex::decode(sig) {
        let arr: [u8; 64] = bytes.try_into().ok()?;
        return Some(Signature::from_bytes(&arr));
    }
    let bytes = B64.decode(sig.trim()).ok()?;
    let arr: [u8; 64] = bytes.try_into().ok()?;
    Some(Signature::from_bytes(&arr))
}

pub fn sign_handshake(cfg: &BlipConfig) -> Option<String> {
    let sk_hex = cfg.mesh_private_key.as_deref()?;
    let pk_hex = cfg.mesh_public_key.as_deref()?;
    let sk = signing_key_from_hex(sk_hex)?;
    let msg = handshake_sign_message(cfg.blip_id, pk_hex);
    let sig = sk.sign(msg.as_bytes());
    Some(hex::encode(sig.to_bytes()))
}

pub fn verify_handshake(from: u8, mesh_public_key: &str, signature_hex: &str) -> bool {
    let Some(vk) = verifying_key_from_hex(mesh_public_key) else {
        return false;
    };
    let Some(sig) = signature_from_hex_or_b64(signature_hex) else {
        return false;
    };
    let msg = handshake_sign_message(from, mesh_public_key);
    vk.verify(msg.as_bytes(), &sig).is_ok()
}

/// Verify Electron Morse v1 handshake (SPKI pubkey + base64 sig, no ECDH).
pub fn verify_electron_handshake_v1(
    from: u8,
    ts: u64,
    nonce: &str,
    mesh_pubkey: &str,
    signature: &str,
) -> bool {
    let Some(vk) = verifying_key_from_spki_b64(mesh_pubkey) else {
        return false;
    };
    let Some(sig) = signature_from_hex_or_b64(signature) else {
        return false;
    };
    let msg = electron_handshake_canonical_v1(from, ts, nonce, mesh_pubkey);
    vk.verify(msg.as_bytes(), &sig).is_ok()
}

/// Accept Rust hex signature **or** Electron Morse-shaped handshake (plaintext bridge).
/// Does not enable AES-GCM; cross-stack stays on plaintext JSON lines after TOFU.
pub fn verify_handshake_flexible(from: u8, msg: &Value) -> bool {
    let pk = pick_mesh_pubkey(msg);
    let sig = pick_mesh_signature(msg);
    if pk.is_empty() {
        return false;
    }
    // Empty sig: allow only when no key material to check (shouldn't happen with pk set).
    if sig.is_empty() {
        return false;
    }
    if verify_handshake(from, &pk, &sig) {
        return true;
    }
    // Electron Spark/Morse dual-field or Morse-only: verify Morse v1 canonical.
    let ts = msg
        .get("ts")
        .and_then(|x| x.as_u64())
        .or_else(|| msg.get("ts").and_then(|x| x.as_i64()).map(|n| n as u64))
        .unwrap_or(0);
    let nonce = msg
        .get("nonce")
        .and_then(|x| x.as_str())
        .unwrap_or("");
    if ts > 0 && !nonce.is_empty() && verify_electron_handshake_v1(from, ts, nonce, &pk, &sig) {
        return true;
    }
    // Last resort for cross-stack: Electron SPKI present + ecdh absent → LAN TOFU
    // (Electron already accepts Rust-era without verifying hex sig the other way).
    let has_ecdh = msg
        .get("ecdhPubkey")
        .and_then(|x| x.as_str())
        .map(|s| !s.is_empty())
        .unwrap_or(false);
    let looks_spki = verifying_key_from_spki_b64(&pk).is_some();
    looks_spki && !has_ecdh
}

/// TOFU: unknown peer OK; known peer must present the same public key.
pub fn tofu_accepts(cfg: &BlipConfig, peer_id: u8, claimed_pk: &str) -> bool {
    match cfg.known_peer_keys.get(&peer_id.to_string()) {
        None => true,
        Some(known) => known == claimed_pk,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_keys() {
        let mut cfg = BlipConfig::default();
        ensure_mesh_keys(&mut cfg);
        assert!(cfg.mesh_public_key.as_ref().unwrap().len() >= 32);
        assert!(cfg.mesh_private_key.as_ref().unwrap().len() >= 32);
        assert!(!peer_key_known(&cfg, 2));
        cfg.known_peer_keys
            .insert("2".into(), cfg.mesh_public_key.clone().unwrap());
        assert!(peer_key_known(&cfg, 2));
    }

    #[test]
    fn sign_verify_roundtrip() {
        let mut cfg = BlipConfig::default();
        cfg.blip_id = 7;
        ensure_mesh_keys(&mut cfg);
        let sig = sign_handshake(&cfg).expect("sig");
        let pk = cfg.mesh_public_key.as_deref().unwrap();
        assert!(verify_handshake(7, pk, &sig));
        assert!(!verify_handshake(8, pk, &sig));
    }

    #[test]
    fn tofu_mismatch() {
        let mut cfg = BlipConfig::default();
        cfg.known_peer_keys.insert("3".into(), "aa".repeat(32));
        assert!(!tofu_accepts(&cfg, 3, &"bb".repeat(32)));
        assert!(tofu_accepts(&cfg, 3, &"aa".repeat(32)));
        assert!(tofu_accepts(&cfg, 4, &"cc".repeat(32)));
    }

    #[test]
    fn pick_aliases_prefer_rust_then_electron() {
        let v = serde_json::json!({
            "meshPubkey": "electron-pk",
            "meshPublicKey": "rust-pk",
            "sig": "electron-sig",
            "meshSignature": "rust-sig",
        });
        assert_eq!(pick_mesh_pubkey(&v), "rust-pk");
        assert_eq!(pick_mesh_signature(&v), "rust-sig");
        let e = serde_json::json!({ "meshPubkey": "e-pk", "sig": "e-sig" });
        assert_eq!(pick_mesh_pubkey(&e), "e-pk");
        assert_eq!(pick_mesh_signature(&e), "e-sig");
    }

    #[test]
    fn flexible_verify_accepts_rust_dual_fields() {
        let mut cfg = BlipConfig::default();
        cfg.blip_id = 9;
        ensure_mesh_keys(&mut cfg);
        let sig = sign_handshake(&cfg).expect("sig");
        let pk = cfg.mesh_public_key.clone().unwrap();
        let msg = serde_json::json!({
            "from": 9,
            "meshProto": 3,
            "meshPublicKey": pk,
            "meshSignature": sig,
            "meshPubkey": pk,
            "sig": sig,
        });
        assert!(verify_handshake_flexible(9, &msg));
    }
}
