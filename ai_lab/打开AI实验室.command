#!/bin/bash
# 天辰 AI 实验室 · 一学期（12 次全部开放）
cd "$(dirname "$0")" || exit 1
PORT=8798

IP=$(ipconfig getifaddr en0 2>/dev/null)
[ -z "$IP" ] && IP=$(ipconfig getifaddr en1 2>/dev/null)

echo ""
echo "  天辰 AI 实验室 · 一学期（12 次全部开放）"
echo "  ---------------------------------"
echo "  本机：http://localhost:$PORT/"
[ -n "$IP" ] && echo "  手机 / iPad：http://$IP:$PORT/   （同一 WiFi）"
echo ""
echo "  按 Ctrl+C 停止"
echo ""

(sleep 1; open "http://localhost:$PORT/") &
exec python3 -m http.server "$PORT"
