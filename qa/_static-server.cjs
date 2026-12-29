const http = require('http')
const fs = require('fs')
const path = require('path')
const root = path.resolve(__dirname, '..')
const port = Number(process.env.PORT || 8123)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2'
}
http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${port}`)
  let file = path.join(root, decodeURIComponent(url.pathname))
  if (!file.startsWith(root)) { res.writeHead(403); return res.end('forbidden') }
  if (url.pathname.endsWith('/')) file = path.join(file, '圆明园.html')
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found') }
    res.writeHead(200, {'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store'})
    res.end(data)
  })
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`))
