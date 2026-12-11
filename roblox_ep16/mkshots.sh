#!/bin/bash
cd "$(dirname "$0")"; cat src/parts/*.js > src/shots.js; node --check src/shots.js && echo ok
