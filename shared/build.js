// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b300', title: 'The super build ends on time and speeds up the crank', date: '2026-12-29' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
