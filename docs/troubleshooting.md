# Troubleshooting — BLIP 2.5.0 Spark

Peers do not appear
: Same subnet or same VPN; allow UDP `42069` and TCP `42070`; do not run two instances on one PC.

Call does not connect
: Both peers online with Mesh Pulse latency; same network segment (or STUN/TURN if you use multi-subnet VPN on the Electron line).

Installer blocked
: Builds are unsigned. Windows: SmartScreen → More info → Run anyway. macOS: right-click → Open on first launch. Prefer verifying SHA-256 from the README Install table.

Feature missing on Rust beta
: Groups, BEACON, SteamLAN, overlay, and Signal Corps are Electron Spark only for now. Prefer 2.5.0 for the full set, or [open an issue](https://github.com/krwg/blip/issues).
