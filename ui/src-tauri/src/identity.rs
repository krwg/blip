use crate::config::BlipConfig;
use ed25519_dalek::{Signature, Signer, SigningKey, Verifier, VerifyingKey};
use rand::rngs::OsRng;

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
    let Ok(sig_bytes) = hex::decode(signature_hex) else {
        return false;
    };
    let Ok(arr) = <[u8; 64]>::try_from(sig_bytes.as_slice()) else {
        return false;
    };
    let sig = Signature::from_bytes(&arr);
    let msg = handshake_sign_message(from, mesh_public_key);
    vk.verify(msg.as_bytes(), &sig).is_ok()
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
}
