import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_PLUGIN_ROOTS, mergePluginRecords, pluginRootsForPlatform, searchPluginIndex } from "../src/plugin-index.mjs";

test("plugin inventory merges formats without losing identity", () => {
  const plugins = mergePluginRecords([
    { name: "Pigments", manufacturer: "Arturia", format: "VST3", version: "7.0", location: "System" },
    { name: "Pigments", manufacturer: "Arturia", format: "AU", version: "7.0", location: "System" },
    { name: "Pro-Q 4", manufacturer: "FabFilter", format: "VST3", version: "4.1", location: "System" }
  ]);

  assert.equal(plugins.length, 2);
  assert.deepEqual(plugins[0].formats, ["AU", "VST3"]);
  assert.equal(plugins[0].name, "Pigments");
  assert.equal(plugins[0].id.length, 16);
});

test("plugin inventory search filters names, makers, and formats", () => {
  const plugins = mergePluginRecords([
    { name: "Pigments", manufacturer: "Arturia", format: "VST3", version: "7.0", location: "System" },
    { name: "Pro-Q 4", manufacturer: "FabFilter", format: "VST3", version: "4.1", location: "System" },
    { name: "SpaceBlender", manufacturer: "Soundtoys", format: "AU", version: "1.0", location: "System" }
  ]);
  const index = { generatedAt: "2026-07-19T00:00:00.000Z", plugins };

  assert.equal(searchPluginIndex(index, { query: "arturia" }).total, 1);
  assert.equal(searchPluginIndex(index, { format: "AU" }).plugins[0].name, "SpaceBlender");
  assert.equal(searchPluginIndex(index, { query: "pro", format: "VST3" }).total, 1);
});

test("plugin roots follow the platform", () => {
  const linux = pluginRootsForPlatform("linux", "/home/tester");
  const linuxPaths = linux.map(root => root.path);
  assert.ok(linuxPaths.includes("/home/tester/.vst3"));
  assert.ok(linuxPaths.includes("/usr/lib/vst3"));
  assert.ok(linuxPaths.includes("/home/tester/.clap"));
  assert.ok(linuxPaths.includes("/usr/lib/clap"));
  assert.ok(linuxPaths.includes("/home/tester/.vst"));
  assert.ok(linuxPaths.includes("/usr/lib/vst"));
  assert.ok(linux.every(root => root.format !== "AU"));

  const darwin = pluginRootsForPlatform("darwin", "/Users/tester");
  assert.ok(darwin.some(root => root.path === "/Library/Audio/Plug-Ins/VST3"));
  assert.ok(darwin.some(root => root.path === "/Users/tester/Library/Audio/Plug-Ins/Components" && root.format === "AU"));

  assert.ok(DEFAULT_PLUGIN_ROOTS.length > 0);
  for (const root of DEFAULT_PLUGIN_ROOTS) {
    assert.ok(["VST2", "VST3", "CLAP", "AU"].includes(root.format));
    assert.ok(["System", "User"].includes(root.location));
  }
});
