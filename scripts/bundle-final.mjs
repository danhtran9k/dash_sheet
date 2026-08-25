import { mkdir, readFile, writeFile } from 'node:fs/promises';

const dashboard = new URL('../dashboard.html', import.meta.url);
const snapshot = new URL('../data/kc_snapshot.js', import.meta.url);
const outputDirectory = new URL('../final/', import.meta.url);
const filename = process.argv[2] || 'kc-dashboard.html';

if (!/^[-_a-zA-Z0-9]+\.html$/.test(filename)) {
  throw new Error('Output filename must contain only letters, numbers, hyphens, underscores, and end in .html.');
}

const output = new URL(filename, outputDirectory);

const [html, snapshotScript] = await Promise.all([
  readFile(dashboard, 'utf8'),
  readFile(snapshot, 'utf8'),
]);

const embeddedSnapshot = snapshotScript.replace(/<\/script/gi, '<\\/script');
const bundled = html.replace(
  '  <script src="data/kc_snapshot.js"></script>',
  `  <script>\n${embeddedSnapshot}</script>`,
);

if (bundled === html) throw new Error('Snapshot script marker was not found in dashboard.html.');

await mkdir(outputDirectory, { recursive: true });
await writeFile(output, bundled);
console.log(`Bundled dashboard to ${output.pathname}`);
