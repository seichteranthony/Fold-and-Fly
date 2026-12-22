// The lab's loader: the game's CPU modules in node, in the page's order, from this tree (or from another at root). Usage: const F = require('./lab_load.js')(root, extra)
const path = require('path');
module.exports = function (root, extra) {
  root = root || path.join(__dirname, '..');
  const list = ['shared/build.js', 'shared/consts.js', 'shared/layout.js', 'shared/phys.js', 'shared/vec.js', 'proc/grow.js', 'proc/frame.js', 'proc/lattice.js', 'proc/air.js', 'proc/valley.js', 'proc/world.js', 'proc/pickups.js', 'proc/energy.js', 'proc/levels.js',
    'proc/rng.js', 'proc/clock.js', 'proc/inputs.js', 'proc/ring.js', 'proc/slowmo.js', 'proc/motor.js', 'proc/keeper.js', 'proc/leave.js', 'proc/stands.js', 'proc/lvjob.js', 'test/cpu_step.js', 'test/cpu_air.js'].concat(extra || []);
  for (const f of list) { try { require(path.join(root, f)); } catch (e) { console.log('skip ' + f + ': ' + String(e.message).slice(0, 120)); } }
  return globalThis.FBF;
};
