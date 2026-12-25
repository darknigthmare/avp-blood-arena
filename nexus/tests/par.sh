#!/bin/sh
# simulation répartie : par.sh <matchs par processus> <niveau>
for i in 0 1 2 3; do node "$(dirname "$0")/sim.mjs" $1 $2 $((i*$1)) "${3:-{\}}" & done; wait
