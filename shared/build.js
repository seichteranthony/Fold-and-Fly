// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b202', title: 'The road and the start: a gravel road down the valley beside the stream, a house and a tree, and a flight that starts at rest on the road under the tree', date: '2026-12-18' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
