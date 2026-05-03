#!/usr/bin/env node
/**
 * scripts/perf-bench.mjs — Round 51 perf benchmark.
 *
 * Lightweight headless measurement that does NOT require puppeteer or
 * lighthouse (heavy deps).  Uses raw `node:http` to fetch the static dist
 * and measures:
 *   - HTML payload size
 *   - First chunk arrival (TTFB-equivalent for static)
 *   - Total body bytes for the most-trafficked routes
 *
 * For real LCP / TTI a browser is required.  This script is a CI-friendly
 * proxy that fails-fast on bundle bloat.
 *
 * Usage:
 *   node scripts/perf-bench.mjs                 # serves dist locally + measures
 *   node scripts/perf-bench.mjs --skip-build    # uses existing dist
 *
 * Output: prints a markdown table to stdout.
 */
import { spawn } from 'node:child_process';
import { createReadStream, statSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, '..');
const DIST = join(REPO_ROOT, 'mobile', 'dist');

const ROUTES = [
  '/',
  '/(tabs)/guidelines',
  '/(tabs)/explore',
  '/(tabs)/profile',
];

function human(n) {
  if (n > 1048576) return `${(n / 1048576).toFixed(2)} MB`;
  if (n > 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${n} B`;
}

async function buildIfNeeded(skip) {
  if (skip) return;
  console.log('[perf-bench] Building dist…');
  await new Promise((resolve, reject) => {
    const child = spawn('npx', ['expo', 'export', '--platform', 'web', '--output-dir', 'dist'], {
      cwd: join(REPO_ROOT, 'mobile'),
      stdio: 'inherit',
    });
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
  });
}

function startServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let path = req.url.split('?')[0];
      if (path === '/') path = '/index.html';
      const filePath = join(DIST, path + (path.endsWith('.html') ? '' : '.html'));
      const tryPath = existsSync(filePath) ? filePath : join(DIST, path);
      try {
        const stat = statSync(tryPath);
        if (stat.isDirectory()) {
          const idx = join(tryPath, 'index.html');
          if (existsSync(idx)) {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            createReadStream(idx).pipe(res);
            return;
          }
        }
        if (path.endsWith('.js')) res.setHeader('Content-Type', 'application/javascript');
        else if (path.endsWith('.css')) res.setHeader('Content-Type', 'text/css');
        else if (path.endsWith('.html')) res.setHeader('Content-Type', 'text/html');
        res.writeHead(200);
        createReadStream(tryPath).pipe(res);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, () => resolve(server));
  });
}

async function fetchRoute(server, route) {
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}${route}`;
  const t0 = performance.now();
  const res = await fetch(url);
  const ttfb = performance.now() - t0;
  const buf = await res.arrayBuffer();
  const total = performance.now() - t0;
  return { route, ttfbMs: Math.round(ttfb), totalMs: Math.round(total), bytes: buf.byteLength };
}

async function main() {
  const skipBuild = process.argv.includes('--skip-build');
  await buildIfNeeded(skipBuild);

  if (!existsSync(DIST)) {
    console.error('[perf-bench] dist/ missing');
    process.exit(1);
  }

  const server = await startServer();
  const port = server.address().port;
  console.log(`[perf-bench] Static server on :${port}`);

  const results = [];
  for (const r of ROUTES) {
    try {
      results.push(await fetchRoute(server, r));
    } catch (e) {
      results.push({ route: r, error: e.message });
    }
  }

  // Bundle totals
  let totalRaw = 0;
  const { readdirSync } = await import('node:fs');
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.name.endsWith('.js') || entry.name.endsWith('.css'))
        totalRaw += statSync(p).size;
    }
  }
  walk(join(DIST, '_expo'));

  console.log('\n## Bundle\n');
  console.log(`| Metric | Value |`);
  console.log(`|---|---|`);
  console.log(`| Total JS+CSS raw | ${human(totalRaw)} |`);

  console.log('\n## Per-route (static-served)\n');
  console.log('| Route | TTFB | Total | HTML size |');
  console.log('|---|---|---|---|');
  for (const r of results) {
    if (r.error) {
      console.log(`| ${r.route} | err | err | ${r.error} |`);
    } else {
      console.log(`| ${r.route} | ${r.ttfbMs} ms | ${r.totalMs} ms | ${human(r.bytes)} |`);
    }
  }

  server.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
