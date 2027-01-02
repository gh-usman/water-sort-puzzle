/**
 * Refreshes the parts of the site that come from the app:
 *   node website/tools/build.js
 * - engine.js: the app's own levels, rules, bottle shapes, board layout and
 *   liquid colours, for the playable demo
 * - privacy-policy.html and shots: from store-listing (resized with sips, on a Mac)
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '../..');
const src = path.join(root, 'src');
const out = path.join(__dirname, '../public');
const store = path.join(root, 'store-listing');
const ts = require(path.join(root, 'node_modules/typescript'));

const files = [
  ...fs.readdirSync(path.join(src, 'game')).filter(f => f.endsWith('.ts')).map(f => `game/${f}`),
  'util/bottle.ts',
  'util/theme/palettes.ts',
  'screens/game/utils/boardLayout.ts',
];
const modules = files.map(file => {
  const { outputText } = ts.transpileModule(fs.readFileSync(path.join(src, file), 'utf8'), {
    compilerOptions: { module: 'CommonJS', target: 'ES2020', removeComments: true },
  });
  const code = outputText.replace(/require\("(\.[^"]+)"\)/g, (_, to) =>
    `require("${path.posix.join(path.posix.dirname(file), to)}")`);
  return `${JSON.stringify(file.slice(0, -3))}(exports, require) {\n${code}}`;
});
fs.writeFileSync(
  path.join(out, 'engine.js'),
  `// Generated from src by website/tools/build.js. Do not edit by hand.
window.WaterSort = (() => {
const modules = {\n${modules.join(',\n')}\n};
const cache = {};
const load = name => {
  if (!cache[name]) { cache[name] = {}; modules[name](cache[name], load); }
  return cache[name];
};
return { ...load('game/index'), ...load('util/bottle'), ...load('util/theme/palettes'), ...load('screens/game/utils/boardLayout') };
})();\n`,
);

fs.copyFileSync(path.join(store, 'privacy-policy.html'), path.join(out, 'privacy-policy.html'));

const shots = path.join(store, 'screenshots-v3');
for (const file of fs.readdirSync(shots).filter(f => /^\d.*\.png$/.test(f))) {
  execFileSync('sips', [
    '-Z', '1280', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82',
    path.join(shots, file), '--out', path.join(out, 'shots', file.replace('.png', '.jpg')),
  ]);
}
