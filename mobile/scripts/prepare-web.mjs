import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = new URL('../dist/', import.meta.url);
const outputPath = fileURLToPath(output);
const index = new URL('index.html', output);
const shell = (await readFile(index, 'utf8'))
  .replace(/<title>.*?<\/title>/s, '<title>Japa Daily</title>')
  .replace('</head>', '<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon-192.png"><meta name="theme-color" content="#a64a29"></head>')
  .replace('</body>', '<script>if ("serviceWorker" in navigator) window.addEventListener("load", () => { navigator.serviceWorker.register("./service-worker.js").catch(console.warn); });</script></body>');

const files = (await readdir(output, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== 'service-worker.js')
  .map((entry) => './' + relative(outputPath, join(entry.parentPath, entry.name)))
  .sort();
const hash = createHash('sha256').update(shell);
for (const file of files) {
  if (file === './index.html') continue;
  hash.update(file).update(await readFile(new URL(file, output)));
}
const version = hash.digest('hex').slice(0, 16);
await writeFile(index, shell);
await writeFile(new URL('service-worker.js', output), `
const prefix = 'japa-daily-assets-';
const version = prefix + ${JSON.stringify(version)};
const files = ${JSON.stringify(['./', ...files])};
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files.map((file) => new Request(file, { cache: 'reload' })))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith(prefix) && name !== version).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => (await caches.open(version)).match('./')));
    return;
  }
  event.respondWith(caches.open(version).then((cache) => cache.match(event.request)).then((cached) => cached || fetch(event.request)));
});
`);
