import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'out');
const apiDir = path.join(root, 'src', 'app', 'api');
const nextTypesDir = path.join(root, '.next');
const stashDir = path.join(os.tmpdir(), `litelearn-api-stash-${Date.now()}`);

let stashed = false;

try {
  // Next.js output: 'export' cannot include /api/* Route Handlers.
  // Temporarily stash src/app/api during the static GitHub Pages showcase build.
  if (fs.existsSync(apiDir)) {
    fs.cpSync(apiDir, stashDir, { recursive: true });
    fs.rmSync(apiDir, { recursive: true, force: true });
    stashed = true;
  }

  // Clear stale .next types so route typegen matches the static export tree
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  execSync('npx next build', {
    stdio: 'inherit',
    env: {
      ...process.env,
      GITHUB_PAGES: 'true',
      NEXT_PUBLIC_STATIC_PREVIEW: 'true',
      NEXT_PUBLIC_BASE_PATH: '/litelearn',
    },
  });

  if (!fs.existsSync(outDir)) {
    throw new Error('Expected out/ directory was not created by next build.');
  }

  fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
  console.log('GitHub Pages static export ready in out/ with .nojekyll');
} finally {
  if (stashed && fs.existsSync(stashDir)) {
    fs.cpSync(stashDir, apiDir, { recursive: true });
    fs.rmSync(stashDir, { recursive: true, force: true });
  }
}