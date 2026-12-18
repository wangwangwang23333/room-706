import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep, extname } from 'node:path';

const preview=process.argv.includes('--dist');
const root = fileURLToPath(new URL(preview?'../dist/':'../src/', import.meta.url));
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml','.wav':'audio/wav'};
// Optional, temporary same-Wi-Fi preview. Bind to one private interface, never a VPN or wildcard.
const lan=process.argv.includes('--lan');
const localAddresses=Object.entries(networkInterfaces()).filter(([name])=>/^(en|wl|eth|Wi-Fi)/i.test(name))
  .flatMap(([,addresses])=>addresses).filter(a=>a.family==='IPv4' && !a.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(a.address));
const host = lan ? localAddresses[0]?.address : '127.0.0.1';
if(!host) throw new Error('未找到可用的局域网地址，请连接 Wi-Fi 后重试');
const prefix = lan ? '/'+randomBytes(16).toString('hex')+'/' : '/';
const port = +(process.env.PORT || (preview?8708:8707));
const server=createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(!pathname.startsWith(prefix))throw Error();
    const file = resolve(root,pathname.slice(prefix.length) || 'index.html');
    if (!file.startsWith(resolve(root)+sep) || !types[extname(file)]) throw Error();
    const data = await readFile(file);
    res.writeHead(200, {'Content-Type':types[extname(file)]+'; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, host, () => console.log(`Room 706 · http://${host}:${port}${prefix}`));

if(lan)setTimeout(()=>server.close(),4*60*60*1000).unref();
