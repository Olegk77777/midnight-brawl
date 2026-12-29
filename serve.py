"""Локальный запуск для проверки на Mac и Windows."""
import os, sys, threading, webbrowser
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

    def send_head(self):
        if any(p.startswith('.') for p in Path(self.translate_path(self.path)).relative_to(Path.cwd()).parts):
            self.send_error(404)
        else:
            return super().send_head()

class Server(ThreadingHTTPServer):
    request_queue_size = 64

if __name__=='__main__':
    try:
        os.chdir(Path(__file__).resolve().parent)
        port=0 if '--no-open' not in sys.argv else 8937
        with Server(('127.0.0.1',port),Handler) as srv:
            url=f'http://127.0.0.1:{srv.server_port}/'
            print(url,flush=True)
            if not port:
                threading.Timer(.3,webbrowser.open,args=[url]).start()
            srv.serve_forever()
    except KeyboardInterrupt:
        pass
    except OSError as e:
        sys.exit(f'Не удалось открыть игру — {e}')
