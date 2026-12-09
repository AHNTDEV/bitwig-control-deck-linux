## Summary
Linux port of Bitwig Control Deck following the MVP scope in [PORTING.md](https://github.com/remymazmanian/bitwig-control-deck/blob/main/PORTING.md), implemented as a single `npm run setup` engine branching on `process.platform`:

- `src/plugin-index.mjs`: platform-aware plugin roots — Linux `~/.vst3`, `/usr/lib/vst3`, `/usr/local/lib/vst3`, `~/.clap`, `/usr/lib/clap`, `/usr/local/lib/clap`, VST2 dirs (`~/.vst`, `/usr/lib/vst`, `/usr/local/lib/vst`); macOS paths unchanged. `.so` recognized as VST2 on Linux, `Info.plist` metadata read on macOS only, separator-safe directory walk.
- `scripts/setup.mjs`: controller script installed to `~/Bitwig Studio/Controller Scripts/Control Deck` on Linux (`~/Documents/...` on macOS unchanged); autostart via systemd user units in `~/.config/systemd/user/` on Linux (launchd kept on macOS); CoreMIDI helper build skipped off macOS with a clear message.
- `install-control-deck.sh`: Linux shell installer (runs the same setup engine, opens the connect guide via `xdg-open`).
- `scripts/build-midi-ports.mjs`: `npm run build:midi-ports` becomes a friendly no-op off macOS.
- `README.md` / `HELP.md`: Linux requirements, install steps, controller path, systemd services, logs (`journalctl --user`), uninstall, FAQ.
- `test/plugin-index.test.mjs`: new test covering platform-specific plugin roots.

## Security posture
Loopback-only binds and the per-install secret are unchanged; no new listening surfaces.

## Verification (Linux, Node.js 22)
- `npm run check` — passes
- `npm test` — 105/105 pass (incl. new platform plugin-root test)
- `node scripts/setup.mjs --skip-build` smoke test — secret generated, controller installed to `~/Bitwig Studio/Controller Scripts/Control Deck/`, systemd units written correctly; MIDI helper and dashboard skipped gracefully
- `npm run index:plugins` — runs cleanly on Linux

## Out of scope (per PORTING.md)
MIDI auto-detect helper (ALSA) and wrapper app — optional on every platform.

Upstream issue in remymazmanian/bitwig-control-deck: to be linked once opened.
__PR_BODY_1b50b4__'
BODY=$(cat .vibe-tmp/pr-body.md) GH_DEBUG=api gh api graphql -f query='mutation($id:String!,$body:String!){updatePullRequest(input:{pullRequestId:$id,body:$body}){pullRequest{number}}} ' -F id=PR_kwDOWFjR8M8AAAABVkwoUw -F body="$BODY" 2>&1 | tail -15; rm -rf .vibe-tmp