/**
 * Cross-stack helpers: Electron Morse/Spark ↔ Tauri/Rust meshProto 3.
 * Rust uses plaintext JSON lines after TOFU; Electron must not AES-GCM seal to those peers.
 */

export const RUST_MESH_PROTO = 3;
export const RUST_HS_CANON_PREFIX = 'blip-hs-v3|';

/** True when announce/handshake looks like Tauri/Rust (meshProto ≥ 3 or Rust field names). */
export function isRustEraMeshMessage(msg) {
  if (!msg || typeof msg !== 'object') return false;
  const proto = Number(msg.meshProto);
  if (Number.isFinite(proto) && proto >= RUST_MESH_PROTO) return true;
  const hasRustPk = !!(msg.meshPublicKey && !msg.meshPubkey);
  const hasRustSig = !!(msg.meshSignature && !msg.sig);
  return hasRustPk || hasRustSig;
}

export function isRustEraPeer(peer) {
  if (!peer) return false;
  if (peer.meshRust || peer.rustMesh) return true;
  const proto = Number(peer.meshProto);
  return Number.isFinite(proto) && proto >= RUST_MESH_PROTO;
}

export function rustHandshakeCanonical(from, meshPublicKey) {
  return `${RUST_HS_CANON_PREFIX}${Number(from)}|${String(meshPublicKey || '')}`;
}

/** Normalize pubkey from either Electron (meshPubkey) or Rust (meshPublicKey) field. */
export function pickMeshPubkey(msg) {
  return String(msg?.meshPubkey || msg?.meshPublicKey || '');
}

/** Normalize signature from either Electron (sig) or Rust (meshSignature) field. */
export function pickMeshSignature(msg) {
  return String(msg?.sig || msg?.meshSignature || '');
}

/**
 * Build a dual-friendly plaintext handshake for Rust peers (no ECDH).
 * Includes Morse-shaped fields plus Rust aliases so either stack can parse.
 */
export function buildRustCompatHandshakePacket(config, fromId, type = 'mesh-handshake') {
  const from = Number(fromId);
  const ts = Date.now();
  const nonce = `${ts}-${Math.random().toString(36).slice(2, 10)}`;
  const meshPubkey = config.meshPublicKey || '';
  return {
    type,
    meshProto: RUST_MESH_PROTO,
    from,
    ts,
    nonce,
    meshPubkey,
    meshPublicKey: meshPubkey,
    displayName: config.displayName || '',
    // sig / meshSignature filled by caller after signing Morse and/or Rust canonical
  };
}
