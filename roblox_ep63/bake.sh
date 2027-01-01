#!/bin/bash
# bake.sh dog|lion : sculpts the animal (runs in a temp dir that can see three.js) and leaves assets/<name>.{json,bin}
cd "$(dirname "$0")"; D=out/bake_$1; mkdir -p $D/src $D/assets; cp bake_bichos.mjs $D/; cp src/quad.js $D/src/; ln -sfn "$(realpath ../fnaf_rockstar/node_modules)" $D/node_modules; echo '{"type":"module"}' > $D/package.json; (cd $D && node bake_bichos.mjs $1 2>&1 | cut -c1-300); cp $D/assets/$1.* assets/ && rm -rf $D
