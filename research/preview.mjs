// Serve only the public site. In particular, keep research and .work private.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve, extname} from 'node:path';

export const pages = ['index', 'method', 'research', 'verify', 'terms', 'privacy'];
const assets = [
  ...['index.html', 'styles.css', 'tokens.css', 'base.css', 'hero.js'].map(name => 'design2/'+name),
  ...['hero-1', 'hero-2'].flatMap(dir => ['index.html', 'styles.css', 'hero.js'].map(name => 'design2/'+dir+'/'+name)),
  ...['abhishek', 'himanshu'].map(name => 'design2/people/'+name+'.jpg'),
  ...['design3', 'design4'].flatMap(dir => ['index.html', 'styles.css', 'nav.js'].map(name => dir+'/'+name)),
  ...['nvidia','google','walmart','netflix','yc','northeastern'].map(name => 'assets/logos/'+name+'.svg'),
  'assets/training-maze.jpg', 'assets/maze-study.jpg', 'assets/mountain.svg',
  ...['dates', 'holdout', 'loophole', 'census', 'every'].map(name => 'assets/covers/'+name+'.svg'), 'main.js', 'motion.js', 'study-data.js', 'assets/humaneval-study.py', 'styles.css', 'mark.svg', 'fixture.js', 'sample.json', 'verify.js',
  ...['la-tour-cheat'].flatMap(name =>
    ['', '-768', '-1536'].map(size => 'assets/'+name+size+'.jpg')),
  'assets/fonts/commit-mono-lurq.woff', 'assets/fonts/commit-OFL.txt',
  ...['hankengrotesk', 'ebgaramond', 'fragmentmono'].flatMap(name =>
    ['.woff2','-OFL.txt'].map(ext => 'assets/fonts/' + name + ext))
];
const types = {'.py':'text/plain; charset=utf-8', '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.webm':'video/webm', '.woff':'font/woff', '.woff2':'font/woff2', '.json':'application/json'};
export const files = new Set([...pages.map(name => name+'.html'), ...assets]);

export function preview(port = 0) {
  return createServer(async (req, res) => {
    const path = req.url.split('?')[0].slice(1);
    const file = /^design2(\/hero-[12])?\/?$|^design[34]\/?$/.test(path) ? path.replace(/\/?$/, '/index.html') : path || 'index.html';
    if (!files.has(file)) return res.writeHead(404).end();
    try {
      const data = await readFile(new URL('../'+file, import.meta.url));
      res.writeHead(200, {'Content-Type':types[extname(file)] || 'text/plain'}).end(data);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(port, '127.0.0.1');
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4321);
  const server = preview(port);
  server.on('listening', () => console.log('http://127.0.0.1:' + server.address().port));
}
