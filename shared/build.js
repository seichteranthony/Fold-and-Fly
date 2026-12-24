// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b216', title: 'The big throttle holds a target, each engine shows its thrust, its charge and its blades, the hamster winds one engine at a time, and the sun and the moon cast the outline of the plane\'s shadow', date: '2026-12-24' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
