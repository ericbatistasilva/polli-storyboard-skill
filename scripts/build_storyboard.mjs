#!/usr/bin/env node
/**
 * Build an illustrated HTML storyboard using the official Pollinations CLI (`polli`).
 * Uses Pollinations device-flow sign-in (`polli auth login`) — no manual API keys required.
 * Zero external npm dependencies — requires Node.js 18+.
 *
 * Usage:
 *   node scripts/build_storyboard.mjs <manifest.json> [output-dir]
 */

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function resolvePolliRunner() {
  try {
    await execFileAsync('polli', ['--version']);
    return { cmd: 'polli', prefixArgs: [] };
  } catch {
    return { cmd: 'npx', prefixArgs: ['-y', '@pollinations/cli@latest'] };
  }
}

async function runPolli(runner, args) {
  const { stdout, stderr } = await execFileAsync(runner.cmd, [...runner.prefixArgs, ...args], {
    maxBuffer: 10 * 1024 * 1024
  });
  return { stdout, stderr };
}

async function ensureAuthenticated(runner) {
  try {
    await runPolli(runner, ['auth', 'status']);
  } catch {
    throw new Error(
      'Not signed in to Pollinations. Run `polli auth login` (or `polli --json auth login --no-browser` for agents) first.'
    );
  }
}

async function generatePanelImage(runner, panel, manifest, outDir) {
  const fullPrompt = [panel.shotType, panel.prompt, manifest.styleAnchor]
    .filter(Boolean)
    .join(', ');
  const model = panel.model || manifest.model || 'flux';
  const width = String(manifest.width || 1280);
  const height = String(manifest.height || 720);
  const seed = String(panel.seed ?? 1000 + Number(panel.number || 1));

  const filename = `panel-${String(panel.number).padStart(2, '0')}.jpg`;
  const outPath = path.join(outDir, filename);

  await runPolli(runner, [
    'gen',
    'image',
    fullPrompt,
    '--model',
    model,
    '--width',
    width,
    '--height',
    height,
    '--seed',
    seed,
    '--output',
    outPath
  ]);

  return filename;
}

async function generatePanelAudio(runner, panel, manifest, outDir) {
  const text = (panel.dialogue || panel.caption || '').trim();
  if (!text) return null;

  const voice = manifest.narration?.voice || 'nova';
  const filename = `panel-${String(panel.number).padStart(2, '0')}.mp3`;
  const outPath = path.join(outDir, filename);

  try {
    await runPolli(runner, ['gen', 'audio', text, '--voice', voice, '--output', outPath]);
    return filename;
  } catch (err) {
    console.warn(`Audio skipped for panel ${panel.number}: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

function buildHtml(manifest, renderedPanels) {
  const cardsHtml = renderedPanels
    .map(
      (p) => `
      <article class="panel-card">
        <div class="panel-frame">
          <img src="./${escapeHtml(p.imageFile)}" alt="Panel ${p.number}: ${escapeHtml(p.shotType)}" loading="lazy" />
          <span class="panel-badge">#${p.number} · ${escapeHtml(p.shotType)}</span>
        </div>
        <div class="panel-meta">
          <div class="panel-move">🎥 ${escapeHtml(p.cameraMove || 'Static')}</div>
          <p class="panel-caption">${escapeHtml(p.caption)}</p>
          ${p.dialogue ? `<blockquote class="panel-dialogue">“${escapeHtml(p.dialogue)}”</blockquote>` : ''}
          ${p.audioFile ? `<audio controls preload="none" src="./${escapeHtml(p.audioFile)}"></audio>` : ''}
        </div>
      </article>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(manifest.title)} — Polli Storyboard</title>
  <style>
    :root { --bg: #0b1120; --card: #111827; --border: #1f2937; --text: #f8fafc; --muted: #94a3b8; --accent: #38bdf8; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, sans-serif; padding: 28px 20px 48px; }
    header { max-width: 1120px; margin: 0 auto 28px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; border-bottom: 1px solid var(--border); padding-bottom: 18px; }
    h1 { font-size: 28px; margin-bottom: 6px; }
    .logline { color: var(--muted); max-width: 680px; line-height: 1.5; }
    .style-pill { font-size: 12px; color: #bae6fd; background: rgba(56,189,248,.12); border: 1px solid rgba(56,189,248,.35); padding: 6px 12px; border-radius: 999px; margin-top: 10px; display: inline-block; }
    .grid { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; }
    .panel-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
    .panel-frame { position: relative; aspect-ratio: 16 / 9; background: #020617; }
    .panel-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .panel-badge { position: absolute; top: 10px; left: 10px; background: rgba(2,6,23,.82); border: 1px solid rgba(255,255,255,.15); padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .panel-meta { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; }
    .panel-move { font-size: 12px; color: var(--accent); font-weight: 600; }
    .panel-caption { font-size: 14px; line-height: 1.5; color: #e2e8f0; }
    .panel-dialogue { border-left: 3px solid var(--accent); padding-left: 10px; font-style: italic; color: #f8fafc; font-size: 14px; }
    audio { width: 100%; margin-top: 6px; height: 34px; }
    footer { max-width: 1120px; margin: 32px auto 0; display: flex; justify-content: space-between; align-items: center; color: var(--muted); font-size: 12px; }
    @media print { body { background: #fff; color: #000; } .panel-card { break-inside: avoid; border-color: #cbd5e1; background: #fff; } .panel-caption, .panel-dialogue { color: #0f172a; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${escapeHtml(manifest.title)}</h1>
      <p class="logline">${escapeHtml(manifest.logline || '')}</p>
      <span class="style-pill">Style: ${escapeHtml(manifest.styleAnchor || 'Default')}</span>
    </div>
    <a href="https://pollinations.ai/?ref=badge" target="_blank" rel="noopener noreferrer">
      <img src="https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg" alt="Made with pollinations.ai" height="26" />
    </a>
  </header>
  <main class="grid">
    ${cardsHtml}
  </main>
  <footer>
    <span>Generated with Polli Storyboard Skill</span>
    <span>Model: ${escapeHtml(manifest.model || 'flux')}</span>
  </footer>
</body>
</html>`;
}

async function main() {
  const manifestPath = process.argv[2];
  const outDir = process.argv[3] || './storyboard-out';

  if (!manifestPath) {
    console.error('Usage: node scripts/build_storyboard.mjs <manifest.json> [output-dir]');
    process.exit(1);
  }

  const runner = await resolvePolliRunner();
  await ensureAuthenticated(runner);

  const raw = await fs.readFile(manifestPath, 'utf8');
  const manifest = JSON.parse(raw);
  if (!Array.isArray(manifest.panels) || manifest.panels.length === 0) {
    throw new Error('Manifest must include a non-empty "panels" array.');
  }

  await fs.mkdir(outDir, { recursive: true });
  const renderedPanels = [];

  for (const panel of manifest.panels) {
    console.log(`Generating panel #${panel.number}...`);
    const imageFile = await generatePanelImage(runner, panel, manifest, outDir);
    const audioFile = manifest.narration?.enabled
      ? await generatePanelAudio(runner, panel, manifest, outDir)
      : null;
    renderedPanels.push({ ...panel, imageFile, audioFile });
  }

  const htmlPath = path.join(outDir, 'storyboard.html');
  await fs.writeFile(htmlPath, buildHtml(manifest, renderedPanels), 'utf8');
  console.log(`Storyboard ready: ${htmlPath}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
