#!/bin/sh
cd "$(dirname "$0")"
(sleep 1; (xdg-open http://localhost:3030 || open http://localhost:3030) >/dev/null 2>&1) &
node server.js
