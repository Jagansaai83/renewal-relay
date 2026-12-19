from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import sys

class PublicArtifactHandler(SimpleHTTPRequestHandler):
    # Avoid OS-specific MIME registry values for JS modules, especially with nosniff.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".css": "text/css",
        ".html": "text/html",
    }

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])),
                        partial(PublicArtifactHandler, directory="app")).serve_forever()
