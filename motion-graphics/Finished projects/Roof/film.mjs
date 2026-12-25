// Shows, checks and exports the film in index.html.
//   node film.mjs play                      opens it in your browser
//   node film.mjs look [seconds ...]        saves frames to look/ (12 across the film, or the ones you name)
//   node film.mjs export [name]             writes output/<name>.mp4 with real motion blur
//   node film.mjs check                     says if you're ready to export
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { once } from 'node:events';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);
const FPS = 30, BLUR = 14; // fourteen moments are blended into every frame, across half of its time, like a camera shutter
const [mode = 'check', ...rest] = process.argv.slice(2);
const FILE = 'index.html';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.json': 'application/json' };

// A web server for this folder only. It answers this computer and nobody else.
async function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return void res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, base: `http://127.0.0.1:${server.address().port}/` };
}

// One typo in the code gives an empty page, so look for one first and say which line it's on.
function typos() {
  if (!fs.existsSync(FILE)) throw Error(`${FILE} isn't here yet. Make a video with one of the prompts first.`);
  const html = fs.readFileSync(FILE, 'utf8'), tmp = path.join(fs.realpathSync(os.tmpdir()), `film-check-${process.pid}.mjs`);
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']?(importmap|application\/json|x-shader)/i.test(m[1])) continue;
    const before = html.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1;
    fs.writeFileSync(tmp, '\n'.repeat(before) + m[2]);
    const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
    fs.rmSync(tmp, { force: true });
    if (r.status !== 0) throw Error(`There's a typo in ${FILE}:\n${r.stderr.split('\n').slice(0, 5).join('\n').replaceAll(tmp, FILE)}`);
  }
}

async function play() {
  typos();
  const { base } = await serve(), url = base + FILE;
  console.log(`Playing at ${url}\nPress Control+C to stop.`);
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore' }).on('error', () => {});
}

async function browser() {
  let chromium;
  try { ({ chromium } = await import('playwright-core')); } catch { throw Error('playwright-core is missing. Run: npm ci --ignore-scripts --no-audit --no-fund'); }
  try { return await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] }); }
  catch (e) { throw Error('Google Chrome could not start. Install desktop Chrome, then try again.\n' + e.message.split('\n')[0]); }
}

async function open(b, base) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }), problems = [];
  p.on('pageerror', e => problems.push(e.message));
  p.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  await p.route('**/*', r => (/^(data|blob):/.test(r.request().url()) || r.request().url().startsWith(base)) ? r.continue() : r.abort());
  await p.goto(base + FILE + '?still', { waitUntil: 'load' });
  try { await p.waitForFunction(() => typeof window.seek === 'function' && window.FILM?.seconds > 0, null, { timeout: 30000 }); }
  catch { throw Error(`${FILE} needs window.seek(seconds) and window.FILM = { width, height, seconds }.` + (problems.length ? ' The page says: ' + problems[0] : '')); }
  const film = await p.evaluate(async () => { await document.fonts.ready; return { ...window.FILM }; });
  await p.setViewportSize({ width: film.width || 1920, height: film.height || 1080 });
  return { p, film, problems };
}

const shoot = async (p, t, quality) => { await p.evaluate(async t => { await window.seek(t); }, t); return p.screenshot({ type: 'jpeg', quality }); };

async function look() {
  typos();
  const b = await browser(), { server, base } = await serve();
  try {
    const { p, film, problems } = await open(b, base);
    const asked = rest.map(Number).filter(n => n >= 0), many = !asked.length;
    const times = many ? Array.from({ length: 12 }, (_, i) => +(i * (film.seconds - 0.05) / 11).toFixed(2)) : asked;
    fs.rmSync('look', { recursive: true, force: true }); fs.mkdirSync('look');
    const shots = [];
    for (const t of times) {
      const s = await shoot(p, t, 88); shots.push(s.toString('base64'));
      if (!many) { fs.writeFileSync(`look/${t}s.jpg`, s); console.log(`look/${t}s.jpg`); }
    }
    if (many) {
      const tall = film.height > film.width, cols = tall ? 6 : 3, w = tall ? 320 : 640;
      const s = await b.newPage({ viewport: { width: cols * w, height: 400 } });
      await s.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px)">${shots.map((d, i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${d}" style="width:${w}px;display:block"><b style="position:absolute;left:6px;top:6px;font:700 18px system-ui;background:#000c;color:#fff;padding:2px 8px;border-radius:6px">${times[i]}s</b></div>`).join('')}</body>`, { waitUntil: 'load' });
      await s.screenshot({ path: 'look/sheet.jpg', type: 'jpeg', quality: 88, fullPage: true });
      console.log(`look/sheet.jpg  ${times.length} frames across ${film.seconds} seconds`);
    }
    // How much of the picture changes, half second by half second. Still stretches read as a slideshow.
    if (many) {
      const small = await b.newPage({ viewport: { width: 160, height: 90 } }), frames = [];
      for (let t = 0; t < film.seconds; t += 0.5) frames.push((await shoot(p, t, 60)).toString('base64'));
      const moved = await small.evaluate(async list => {
        const c = new OffscreenCanvas(160, 90).getContext('2d', { willReadFrequently: true }), out = []; let last;
        for (const d of list) {
          const im = new Image(); im.src = 'data:image/jpeg;base64,' + d; await im.decode(); c.drawImage(im, 0, 0, 160, 90);
          const px = c.getImageData(0, 0, 160, 90).data; let n = 0;
          if (last) { for (let i = 0; i < px.length; i += 4) if (Math.abs(px[i] - last[i]) + Math.abs(px[i + 1] - last[i + 1]) + Math.abs(px[i + 2] - last[i + 2]) > 36) n++; out.push(n / 144); }
          last = px;
        }
        return out;
      }, frames);
      const still = moved.map((m, i) => [i / 2, m]).filter(([t, m]) => m < 1 && t < film.seconds - 2).map(([t]) => t);
      console.log(`picture changed every half second (%): ${moved.map(m => m.toFixed(0)).join(' ')}`);
      console.log(still.length ? `Almost nothing moves at ${still.join('s, ')}s` : 'Nothing sits still');
    }
    if (problems.length) console.log('The page reported: ' + [...new Set(problems)].slice(0, 5).join(' | '));
  } finally { await b.close(); server.close(); }
}

const ffmpeg = () => spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;

async function check() {
  if (!ffmpeg()) throw Error('FFmpeg is missing. It turns the frames into an MP4.');
  await (await browser()).close();
  console.log('Ready to export');
}

async function exportFilm() {
  typos();
  if (!ffmpeg()) throw Error('FFmpeg is missing. It turns the frames into an MP4.');
  const out = `output/${rest[0] || 'movie'}.mp4`, part = out.replace('.mp4', '.part.mp4');
  if (fs.existsSync(out)) throw Error(`${out} is already there. Move or rename it, then export again.`);
  const b = await browser(), { server, base } = await serve();
  try {
    const { p, film } = await open(b, base), sound = fs.existsSync('sound.wav'), total = Math.round(film.seconds * FPS);
    fs.mkdirSync('output', { recursive: true });
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS * BLUR), '-i', 'pipe:0', ...(sound ? ['-i', 'sound.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []), '-t', String(film.seconds),
      '-vf', `tmix=frames=${BLUR},select='eq(mod(n\\,${BLUR})\\,${BLUR - 1})',setpts=N/${FPS}/TB,scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p`, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = once(ff, 'close');
    for (let i = 0; i < total; i++) {
      for (let k = 0; k < BLUR; k++) {
        const shot = await shoot(p, Math.min(film.seconds, (i + 0.5 * k / BLUR) / FPS), 95);
        if (ff.exitCode !== null) throw Error('FFmpeg stopped early.');
        if (!ff.stdin.write(shot)) await once(ff.stdin, 'drain');
      }
      if (i % 60 === 0) console.log(`${i} / ${total}`);
    }
    ff.stdin.end();
    if ((await done)[0] !== 0) throw Error('FFmpeg could not write the movie.');
    fs.renameSync(part, out);
    console.log(`${out}  ${film.width}x${film.height}  ${film.seconds} seconds  ${sound ? 'with sound' : 'no sound'}`);
  } finally { await b.close(); server.close(); }
}

try { await ({ play, look, check, export: exportFilm }[mode] ?? (() => { throw Error('Use play, look, check or export.'); }))(); }
catch (e) { console.error(e.message); process.exitCode = 1; }
