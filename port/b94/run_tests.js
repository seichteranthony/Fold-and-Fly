// node run_tests.js  ->  the crease engine's fold tests, then the flight suite (b26: 17/17 and 36/36)
global.FBF = require('./engine.js');
const FLY = require('./flight.js');
const r = FBF.runTests({ drags: 2000 }), arr = Array.isArray(r) ? r : (r.results || r.tests || []);
console.log('fold tests', arr.filter((x) => x.pass).length + '/' + arr.length);
const f = FLY.runTests({ wild: 2 });
for (const x of f.results) console.log((x.pass ? 'PASS ' : 'FAIL ') + x.name + ' :: ' + x.detail);
console.log('flight tests', f.results.filter((x) => x.pass).length + '/' + f.results.length);
