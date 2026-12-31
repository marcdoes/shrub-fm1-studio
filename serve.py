#!/usr/bin/env python3
"""Minimal local/LAN HTTP server for SHRUB FM-1 Learning Studio (Mac + iPad Mini)."""

from __future__ import annotations

import argparse
import functools
import http.server
import socket
import socketserver
from pathlib import Path


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def _detect_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def main() -> int:
    parser = argparse.ArgumentParser(description="Serve SHRUB FM-1 Studio locally and on LAN for iPad Mini.")
    parser.add_argument("--host", default="0.0.0.0", help="Bind address (default 0.0.0.0 for LAN/iPad access)")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()

    root = Path(__file__).resolve().parent
    handler = functools.partial(QuietHandler, directory=str(root))
    with ReusableTCPServer((args.host, args.port), handler) as httpd:
        lan_ip = _detect_lan_ip()
        print(f"SHRUB FM-1 Studio (Local):     http://127.0.0.1:{args.port}", flush=True)
        if args.host == "0.0.0.0" and lan_ip != "127.0.0.1":
            print(f"SHRUB FM-1 Studio (iPad LAN):  http://{lan_ip}:{args.port}", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
