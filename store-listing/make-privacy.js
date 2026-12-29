// Builds privacy-policy.html from the text the app shows:
//   node store-listing/make-privacy.js
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const file = path.join(__dirname, '../src/screens/privacy/privacyStrings.ts');
const { code } = babel.transformFileSync(file);
const mod = { exports: {} };
// eslint-disable-next-line no-new-func -- runs our own strings file only
new Function('module', 'exports', 'require', code)(mod, mod.exports, require);
const { title, updated, sections } = mod.exports.privacyStrings;
const esc = s =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} - Water Sort Puzzle</title>
<meta name="description" content="Privacy policy of the Water Sort Puzzle mobile game.">
<style>
  :root { color-scheme: light dark; --bg: #f5f6ff; --card: #fff; --text: #25253a; --soft: #5e607a; --brand: #5149e0; }
  @media (prefers-color-scheme: dark) { :root { --bg: #14141f; --card: #1f1f30; --text: #f2f2fa; --soft: #b4b5cc; --brand: #a29cff; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 17px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: 40px 16px 64px; }
  h1 { margin: 0; font-size: 32px; line-height: 1.2; color: var(--brand); }
  .updated { margin: 8px 0 24px; color: var(--soft); font-size: 15px; }
  article { background: var(--card); border-radius: 20px; padding: 8px 24px 24px; }
  h2 { margin: 24px 0 4px; font-size: 20px; }
  p { margin: 0; }
  section p { color: var(--soft); }
</style>
</head>
<body>
<main>
  <h1>${title}</h1>
  <p class="updated">${esc(updated)}</p>
  <article>
${sections
  .map(
    s => `    <section>
      <h2>${esc(s.heading)}</h2>
      <p>${esc(s.body)}</p>
    </section>`,
  )
  .join('\n')}
  </article>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'privacy-policy.html'), html);
