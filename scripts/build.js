// Builds store-ready zips for Chrome/Edge/Opera and Firefox.
//   node scripts/build.js
// Output: dist/color-highlighter.zip (Chromium) and dist/color-highlighter-firefox.zip (Firefox)
// Zips are written with forward-slash paths (required by addons.mozilla.org).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const FILES = ['background.js', 'content.js', 'shared.js', 'wordlists.js', 'popup.html', 'popup.js', 'popup.css',
  'options.html', 'options.js', 'options.css', 'LICENSE'];
const DIRS = ['icons'];

const GECKO_ID = 'color-highlighter@nijam-uddin-qudraty';

function stage(name, manifest) {
  const dir = path.join(DIST, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  FILES.forEach(f => fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)));
  DIRS.forEach(d => fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true }));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return dir;
}

function zip(dir, out) {
  fs.rmSync(out, { force: true });
  const entries = fs.readdirSync(dir);
  if (process.platform === 'win32') {
    // Windows' bsdtar writes proper zip files with forward slashes.
    execFileSync('C:\\Windows\\System32\\tar.exe', ['-a', '-c', '-f', out, ...entries], { cwd: dir });
  } else {
    execFileSync('zip', ['-r', '-X', out, ...entries], { cwd: dir });
  }
}

const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));

// ---- Chromium (Chrome, Edge, Opera, Brave) ----
const chromeDir = stage('chrome', base);
zip(chromeDir, path.join(DIST, 'color-highlighter.zip'));

// ---- Firefox ----
const ff = JSON.parse(JSON.stringify(base));
ff.background = { scripts: ['shared.js', 'background.js'] };   // Firefox MV3 uses event pages, not service workers
ff.browser_specific_settings = {
  gecko: {
    id: GECKO_ID,
    strict_min_version: '140.0',
    data_collection_permissions: { required: ['none'] }        // the add-on collects no data
  }
};
const ffDir = stage('firefox', ff);
zip(ffDir, path.join(DIST, 'color-highlighter-firefox.zip'));

console.log('Built:\n  dist/color-highlighter.zip\n  dist/color-highlighter-firefox.zip  (version ' + base.version + ')');
