/**
 * Render the two landscape NextSphere demos (Italian + English).
 * Run from the repository root: node scripts/src/render-nextsphere-demo.mjs
 * All final pixels, including the reconstructed interface, are drawn by canvas.
 */
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const renderer = resolve('scripts/src/render-nextsphere-demos.mjs');
const result = spawnSync(process.execPath, [renderer, 'landscape'], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
