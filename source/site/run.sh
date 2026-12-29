python3 -m http.server 8140 --bind 127.0.0.1 -d public >/dev/null 2>&1 & W=$!
node rules.test.mjs 2>&1 | grep -v "PERMISSION_DENIED\|GrpcConnection\|^$\|evaluation error\|false for" & R=$!; NODE_PATH=$(npm root -g) timeout 200 node e2e.js; wait $R; kill $W
