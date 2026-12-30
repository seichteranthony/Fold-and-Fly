#!/bin/bash
# the counts of this tree's programs, by day, as a table (and in $W/stats.json for cost.py): W=/tmp/adreno IR3=... tools/adreno/see.sh FILTER. $W/pipes.json comes from dump.js
H=$(cd "$(dirname "$0")" && pwd); W=${W:-/tmp/adreno}; python3 "$H/mk.py" $W/pipes.json $W/now.json day "${@:2}" && "$H/run.sh" $W/now.json "$1" --ir | python3 "$H/table.py" $W/stats.json
