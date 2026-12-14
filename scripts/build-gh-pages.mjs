import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'out');

execSync('npx next build', {
  stdio: 'inherit',
  env: {
    ...process.env,
    GITHUB_PAGES: 'true',
  },
});

if (!fs.existsSync(outDir)) {
  throw new Error('Expected out/ directory was not created by next build.');
}

fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
console.log('GitHub Pages static export ready in out/ with .nojekyll');