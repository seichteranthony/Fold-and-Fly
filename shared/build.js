// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b207', title: 'Repairs with what is on board: the cabin gives its parts first, then the wing\'s two ends, and when that is not enough an engine comes down', date: '2026-12-22' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
