// Plays the film in your browser, or turns it into an MP4.
//   node film.mjs play [folder or file]
//   node film.mjs check
//   node film.mjs export <file.html> <name>     writes output/<name>.mp4
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { once } from 'node:events';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);
const FPS = 30, SECONDS = 12;
const [mode = 'check', target = 'index.html', name = 'movie'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.json': 'application/json' };

// A web server for this folder only. It answers this computer and nobody else.
async function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const inside = file.startsWith(ROOT + path.sep);
    if (!inside || !fs.existsSync(file) || !fs.statSync(file).isFile()) return void res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, base: `http://127.0.0.1:${server.address().port}/` };
}

function page(file) {
  let f = file.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/$/, '');
  if (!f.endsWith('.html')) f += '/index.html';
  if (!fs.existsSync(f)) throw Error(`${f} isn't here yet. Make a video with one of the prompts first, or play examples/phone.`);
  typos(f);
  return f;
}

// One typo in the code gives a black page, so look for one first and say which line it's on.
function typos(f) {
  const html = fs.readFileSync(f, 'utf8'), tmp = path.join(fs.realpathSync(os.tmpdir()), `film-check-${process.pid}.mjs`);
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']?(importmap|application\/json|x-shader)/i.test(m[1])) continue;
    const before = html.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1;
    fs.writeFileSync(tmp, '\n'.repeat(before) + m[2]);
    const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
    fs.rmSync(tmp, { force: true });
    if (r.status !== 0) throw Error(`There's a typo in ${f}, so it would play as a black page. Ask Claude to fix it:\n${r.stderr.split('\n').slice(0, 5).join('\n').replaceAll(tmp, f)}`);
  }
}

async function play() {
  const file = page(target), { base } = await serve(), url = base + encodeURI(file);
  console.log(`Playing ${file} at ${url}\nPress Control+C to stop.`);
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore' }).on('error', () => {});
}

async function browser() {
  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) throw Error('FFmpeg is missing. It turns the frames into an MP4.');
  let chromium;
  try { ({ chromium } = await import('playwright-core')); } catch { throw Error('playwright-core is missing. Run: npm ci --ignore-scripts --no-audit --no-fund'); }
  try { return await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] }); }
  catch (e) { throw Error('Google Chrome could not start. Install desktop Chrome, then try again.\n' + e.message.split('\n')[0]); }
}

async function open(b, base, file, viewport) {
  const p = await b.newPage({ viewport, deviceScaleFactor: 1 }), problems = [];
  p.on('pageerror', e => problems.push(e.message));
  p.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  await p.route('**/*', r => (/^(data|blob):/.test(r.request().url()) || r.request().url().startsWith(base)) ? r.continue() : r.abort());
  await p.goto(base + encodeURI(file), { waitUntil: 'load' });
  try { await p.waitForFunction(() => typeof window.seek === 'function', null, { timeout: 60000 }); }
  catch { throw Error(`${file} has no window.seek(seconds).` + (problems.length ? ' ' + problems[0] : '')); }
  return p;
}

async function check() {
  const b = await browser(), { server, base } = await serve();
  try { const p = await open(b, base, 'examples/phone/index.html', { width: 960, height: 540 }); await p.evaluate(t => window.seek(t), 1); console.log('Ready to export'); }
  finally { await b.close(); server.close(); }
}

async function exportFilm() {
  const file = page(target), out = `output/${name}.mp4`, part = `output/${name}.part.mp4`;
  if (fs.existsSync(out)) throw Error(`${out} is already there. Move or rename it, then export again.`);
  if (!fs.existsSync('sound.wav') && fs.existsSync('sound.mjs')) {
    console.log('Making sound.wav');
    if (spawnSync(process.execPath, ['sound.mjs'], { stdio: 'inherit' }).status !== 0) throw Error('sound.mjs did not finish.');
  }
  const b = await browser(), { server, base } = await serve();
  try {
    let size = { width: 1920, height: 1080 }, p = await open(b, base, file, size);
    const tall = await p.evaluate(() => { const c = document.querySelector('canvas'); return !!c && c.height > c.width; });
    if (tall) { await p.close(); size = { width: 1080, height: 1920 }; p = await open(b, base, file, size); }
    fs.mkdirSync('output', { recursive: true });
    const sound = fs.existsSync('sound.wav'), total = FPS * SECONDS;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', 'pipe:0', ...(sound ? ['-i', 'sound.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []), '-t', String(SECONDS), '-vf', 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = once(ff, 'close');
    for (let i = 0; i < total; i++) {
      await p.evaluate(async t => { await window.seek(t); }, i / FPS);
      const shot = await p.screenshot({ type: 'jpeg', quality: 95 });
      if (ff.exitCode !== null) throw Error('FFmpeg stopped early.');
      if (!ff.stdin.write(shot)) await once(ff.stdin, 'drain');
      if (i % 60 === 0) console.log(`${i} / ${total}`);
    }
    ff.stdin.end();
    if ((await done)[0] !== 0) throw Error('FFmpeg could not write the movie.');
    fs.renameSync(part, out);
    console.log(`${out}  ${size.width}x${size.height}  ${SECONDS} seconds  ${sound ? 'with sound' : 'no sound'}`);
  } finally { await b.close(); server.close(); }
}

try { await ({ play, check, export: exportFilm }[mode] ?? (() => { throw Error('Use play, check or export.'); }))(); }
catch (e) { console.error(e.message); process.exitCode = 1; }
