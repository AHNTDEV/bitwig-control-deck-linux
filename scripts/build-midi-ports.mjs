#!/usr/bin/env node
// Builds the optional MIDI auto-detect helper. macOS only (CoreMIDI); on
// Linux the helper does not exist and the controller is added manually once
// in Bitwig — the bridge itself communicates over local UDP.

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));

if (process.platform !== "darwin") {
  console.log("The MIDI auto-detect helper is macOS-only; nothing to build on this platform.");
  console.log("Add the controller manually once in Bitwig (Settings \u2192 Controllers).");
  process.exit(0);
}

const result = spawnSync("clang", [
  "-O2", "-framework", "CoreFoundation", "-framework", "CoreMIDI",
  path.join(root, "native", "control_deck_midi_ports.c"),
  "-o", path.join(root, "bin", "control-deck-midi-ports"),
], { stdio: "inherit" });

process.exit(result.status ?? 1);
