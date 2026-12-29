from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import threading,subprocess,os
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  f={'/index.html':'biome.html','/old.html':'../ancien.html'}.get(self.path)
  if not f:self.send_error(404);return
  self.send_response(200);self.send_header('Content-type','text/html;charset=utf-8');self.end_headers();self.wfile.write(Path(f).read_bytes())
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
os.environ.setdefault('VIVARIOM_CHROMIUM','/usr/bin/chromium')
os.environ['VIVARIOM_LEGACY_HTML']=str(Path('../ancien.html').resolve(strict=True))
os.environ['VIVARIOM_PRIOR']=str(Path('../p0.html').resolve(strict=True))
for n in ['sauvegarde','save_recovery_browser','appli_web','bac_browser','replay','resume','advanced']:
 f=Path('tests/'+n+'.js')
 if n in ['sauvegarde','save_recovery_browser','bac_browser']:
  s=f.read_text().replace("'file://'+path.resolve(__dirname,'../biome.html')",repr(url+'/index.html')).replace("pathToFileURL(path.resolve(__dirname,'../biome.html')).href",repr(url+'/index.html')).replace("pathToFileURL(path.resolve(process.env.VIVARIOM_LEGACY_HTML)).href",repr(url+'/old.html'))
  f=Path('tests/.local-'+n+'.js');f.open('x').write(s)
 try:
  print('SUITE',n,flush=True);subprocess.run(['node',str(f)],check=True,timeout=200)
 finally:
  if f.name.startswith('.local-'):f.unlink()
print('ALL GREEN')
