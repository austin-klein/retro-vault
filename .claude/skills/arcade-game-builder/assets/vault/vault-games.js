// Retro Vault game list: one entry per game folder, in the order they appear in the lobby.
// The arcade-game-builder skill adds new games here. After any change, run:
//   python3 .claude/skills/arcade-game-builder/scripts/vault_sync.py .   (from this folder)
// which checks every entry, refreshes sw.js (offline file list + version) and the README games table.
// Keep it strict JSON between the brackets (quoted keys, no trailing commas): the sync script reads it.
window.VAULT_GAMES = [
];
