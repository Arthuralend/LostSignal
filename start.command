#!/bin/bash
# Lost Signal — запуск на macOS (двойной клик)
cd "$(dirname "$0")" || exit 1
PORT=8765
echo "🛰️  Lost Signal: http://localhost:$PORT  (закрой это окно, чтобы остановить)"
(sleep 1 && open "http://localhost:$PORT/index.html") &
python3 -m http.server "$PORT" --bind 127.0.0.1
