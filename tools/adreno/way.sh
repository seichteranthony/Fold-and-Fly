#!/bin/bash
# the blocks of one program of this tree, by day, so one sees what an empty pixel costs and what an inked one: W=/tmp/adreno IR3=... tools/adreno/way.sh 'vsLn/fsLn$' [FRAG|VERT|BVERT]
H=$(cd "$(dirname "$0")" && pwd); W=${W:-/tmp/adreno}; python3 "$H/mk.py" $W/pipes.json $W/now.json day && "$H/run.sh" $W/now.json "$1" --ir > $W/one.txt; grep ERROR $W/one.txt | cut -c1-900; python3 "$H/blocks.py" ${2:-FRAG} < $W/one.txt
