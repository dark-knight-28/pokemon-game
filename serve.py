import http.server
import webbrowser
import threading
import time

PORT = 8000

def open_browser():
    time.sleep(1)
    webbrowser.open(f'http://localhost:{PORT}')

threading.Thread(target=open_browser, daemon=True).start()
http.server.test(HandlerClass=http.server.SimpleHTTPRequestHandler, port=PORT)
