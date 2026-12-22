import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { listThemes, renderNativeCss, renderWebCss, validateThemes } from './render-css.mjs';

const TOKENS = {
  radius: { md: '10px' },
  themes: { light: { accent: 'blue' }, dark: { accent: 'navy' }, ocean: { accent: 'teal' } },
};

test('tokens.json defines the same tokens in every theme', async () => {
  validateThemes(JSON.parse(await readFile(new URL('../tokens.json', import.meta.url), 'utf8')));
});

test('a theme with a missing token is rejected', () => {
  assert.throws(() => validateThemes({ themes: { light: { accent: 'blue' }, dark: {} } }), /"dark": missing \[accent\]/);
});

test('web css scopes each theme to data-theme', () => {
  const css = renderWebCss(TOKENS);
  assert.match(css, /:root,\n\[data-theme='light'\],\n\.light \{/);
  assert.match(css, /\[data-theme='ocean'\] \{\n {2}color-scheme: light;\n {2}--color-accent: teal;/);
});

test('native css has one variant per theme', () => {
  const css = renderNativeCss(TOKENS);
  for (const theme of listThemes(TOKENS).all) {
    assert.ok(css.includes(`@variant ${theme} {`));
  }
  assert.deepEqual(listThemes(TOKENS).extra, ['ocean']);
});
