// Screenshot aus Nutzersicht: startet Vite, öffnet <url-pfad> in Chromium (headless),
// führt optionale Klicks aus und speichert proof/<name>.png.
// Aufruf: npm run proof -- <url-pfad> [--click <selector>]... [--wait <ms>] [--name <datei>]
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    click: { type: 'string', multiple: true, default: [] },
    wait: { type: 'string', default: '1500' },
    name: { type: 'string' },
  },
});
const urlPath = positionals[0] ?? '/';
const name = values.name ?? (urlPath.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'start');
const out = `proof/${name}.png`;
const waitMs = Number(values.wait);
if (values.wait.trim() === '' || !Number.isFinite(waitMs) || waitMs < 0) {
  console.error(`--wait braucht Millisekunden >= 0, bekam: ${values.wait}`);
  process.exit(2);
}

const server = await createServer({
  configFile: 'vite.config.js', // Port aus vite.config.js, belegt -> nächster freier
  server: { host: '127.0.0.1' },
  logLevel: 'error',
});
await server.listen();
const base = server.resolvedUrls.local[0];
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.error('pageerror:', e.message));
  await page.goto(new URL(urlPath.replace(/^\//, ''), base).href);
  for (const selector of values.click) await page.click(selector);
  await page.waitForTimeout(waitMs);
  mkdirSync('proof', { recursive: true });
  await page.screenshot({ path: out });
  console.log(`proof: ${out} (${page.url()}, Klicks: ${values.click.join(' ') || 'keine'})`);
} finally {
  await browser?.close();
  await server.close();
}
