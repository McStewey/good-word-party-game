// Cloudflare Vite 2 emits a Worker and client assets outside the Sites upload root.
import assert from 'node:assert/strict';
import { cpSync, existsSync, lstatSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const output = join(root, '.cloudflare', 'output');
const worker = join(output, 'v1', 'workers', 'default');
const json = path => JSON.parse(readFileSync(path, 'utf8'));
for (const path of [dist, join(root, '.cloudflare'), output]) {
  if (existsSync(path)) assert(!lstatSync(path).isSymbolicLink(), 'Unexpected build directory link');
}
if (process.argv[2] === 'clean') {
  // Clear only generated outputs before Vinext and sites() write fresh files.
  for (const path of [dist, output]) rmSync(path, { recursive: true, force: true });
} else {
  assert.equal(process.argv[2], 'package');
  assert.deepEqual(readdirSync(join(output, 'v1', 'workers')), ['default']);
  const config = json(join(worker, 'worker.config.json'));
  assert.equal(config.manifest.mainModule, 'index.js');
  assert(config.compatibilityFlags.includes('nodejs_compat'));
  const hosting = json(join(root, '.openai', 'hosting.json'));
  assert.deepEqual(json(join(dist, '.openai', 'hosting.json')), hosting);
  for (const type of ['d1', 'r2']) {
    if (!hosting[type]) continue;
    const binding = config.env[hosting[type]];
    assert.equal(binding.type, type);
    assert.equal(binding.dev?.remote, false);
  }
  const server = join(dist, 'server');
  const client = join(dist, 'client');
  cpSync(join(worker, 'bundle'), server, { recursive: true });
  cpSync(join(worker, 'assets'), client, { recursive: true });
  cpSync(join(root, 'pages', 'public', 'bible-scenes-backdrop.png'),
    join(client, 'good-word-party-game', 'bible-scenes-backdrop.png'));
  cpSync(join(worker, 'vinext-externals.json'), join(server, 'vinext-externals.json'));
  const entry = readFileSync(join(server, 'index.js'), 'utf8');
  assert(/export\s*(?:default\b|\{[^}]*\bas\s+default\b)/.test(entry), 'Missing Worker default export');
  assert(readdirSync(join(client, '_next', 'static')).length, 'Missing client assets');
  assert(readFileSync(join(server, 'BUILD_ID'), 'utf8').trim(), 'Missing Vinext build ID');
  console.log('Sites package verified: Worker, assets, bindings and hosting metadata.');
}
