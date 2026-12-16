use crate::config::BlipConfig;
use ed25519_dalek::{SigningKey, VerifyingKey};
use rand::rngs::OsRng;

/// Ensure durable Ed25519 mesh identity exists (LAN trust-on-first-use).
/// Session transport encryption can layer on these keys later; 3.0 MVP
/// persists peer `meshPublicKey` from handshake into `known_peer_keys`.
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
}
