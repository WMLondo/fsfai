// tokens.json → dist/web.css, dist/native.css and dist/themes.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { listThemes, renderNativeCss, renderWebCss, validateThemes } from './render-css.mjs';

const BANNER = '/* Generated from tokens.json by scripts/build-css.mjs. Do not edit. */\n';
const packageFile = (path) => new URL(`../${path}`, import.meta.url);

const tokens = JSON.parse(await readFile(packageFile('tokens.json'), 'utf8'));
validateThemes(tokens);

await mkdir(packageFile('dist/'), { recursive: true });
await writeFile(packageFile('dist/web.css'), BANNER + renderWebCss(tokens));
await writeFile(packageFile('dist/native.css'), BANNER + renderNativeCss(tokens));
await writeFile(packageFile('dist/themes.json'), `${JSON.stringify(listThemes(tokens), null, 2)}\n`);
