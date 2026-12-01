#!/bin/bash
cd "$(dirname "$0")"
echo "Starting Vaishnav IMF Services preview at http://127.0.0.1:8000/index.html"
open "http://127.0.0.1:8000/index.html" 2>/dev/null || true
python3 -m http.server 8000 --bind 127.0.0.1
