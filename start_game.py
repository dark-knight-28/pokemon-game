#!/usr/bin/env python3
"""
Pokemon Game Server
Starts HTTP server and opens browser automatically
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import threading
import time

PORT = 8000

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add cache control headers to prevent caching during development
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()

def open_browser():
    """Open browser after a short delay to ensure server is ready"""
    time.sleep(1)
    url = f'http://localhost:{PORT}'
    print(f'\n🎮 Opening game in browser: {url}\n')
    webbrowser.open(url)

def main():
    # Change to script directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))

    # Create server
    Handler = MyHTTPRequestHandler

    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print("=" * 60)
            print(f"🎮 Pokemon Game Server Starting...")
            print(f"📡 Server running at: http://localhost:{PORT}")
            print(f"📂 Serving files from: {os.getcwd()}")
            print("=" * 60)
            print("\n⌨️  Press Ctrl+C to stop the server\n")

            # Open browser in separate thread
            browser_thread = threading.Thread(target=open_browser, daemon=True)
            browser_thread.start()

            # Start serving
            httpd.serve_forever()

    except KeyboardInterrupt:
        print("\n\n👋 Server stopped. Thanks for playing!\n")
        sys.exit(0)
    except OSError as e:
        if "address already in use" in str(e).lower():
            print(f"\n❌ Error: Port {PORT} is already in use!")
            print(f"💡 Try killing the existing process or use a different port.\n")
            sys.exit(1)
        else:
            raise

if __name__ == "__main__":
    main()
