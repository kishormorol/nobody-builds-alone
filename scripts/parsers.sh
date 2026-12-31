#!/bin/sh
set -eu
mkdir -p .tmp/parse vendor
npm install --prefix .tmp/parse --ignore-scripts --no-audit --no-fund --save-exact smol-toml@1.9.1 yaml@2.9.1 esbuild@0.28.2
cd .tmp/parse
echo "export {parse as parseToml} from 'smol-toml';export {parse as parseYaml} from 'yaml'" > entry.mjs
node_modules/.bin/esbuild entry.mjs --bundle --minify --format=esm --platform=browser --outfile=../../vendor/parsers.mjs
for lib in smol-toml yaml; do cp "node_modules/$lib/LICENSE" "../../vendor/$lib-LICENSE.txt"; done
