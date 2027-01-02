"""Paikallinen palvelin, joka pakkaa tekstitiedostot (gzip) ja vahvistaa toistuvat haut (ETag, max-age=0) kuten julkaisupalvelin; otsakkeet tarkistettu osoitteesta kaurivo.com 24.12.2026. python3 tools/lataus.py <portti>"""
import gzip, hashlib, http.server, os, sys
class P(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def do_GET(self):
        f = self.translate_path(self.path.split('?')[0])
        if not os.path.isfile(f): return self.send_error(404)
        d = open(f, 'rb').read(); z = f.endswith(('.html', '.css', '.js', '.svg'))
        if z: d = gzip.compress(d, 9)
        e = '"%s"' % hashlib.md5(d).hexdigest(); sama = self.headers.get('If-None-Match') == e
        if sama: d = b''
        self.send_response(304 if sama else 200); self.send_header('ETag', e); self.send_header('Cache-Control', 'public, max-age=0'); self.send_header('Content-Type', self.guess_type(f)); self.send_header('Content-Length', str(len(d)))
        if z: self.send_header('Content-Encoding', 'gzip')
        self.end_headers(); self.wfile.write(d)
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), P).serve_forever()
