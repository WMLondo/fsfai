/** Themes every platform knows without registering them. */
const BUILT_IN_THEMES = ['light', 'dark'];
const DEFAULT_THEME = 'light';
/** Themes with a dark background: they set `color-scheme: dark` on the web. */
const DARK_THEMES = ['dark'];

const colorLines = (tokens, indent) =>
  Object.entries(tokens)
    .map(([name, value]) => `${indent}--color-${name}: ${value};`)
    .join('\n');

const radiusLines = (radius, indent) =>
  Object.entries(radius)
    .map(([name, value]) => `${indent}--radius-${name}: ${value};`)
    .join('\n');

/** Every theme defines the same tokens: a missing one would silently fall back to another theme's color. */
export const validateThemes = ({ themes }) => {
  const expected = Object.keys(themes[DEFAULT_THEME]).toSorted();
  for (const [theme, tokens] of Object.entries(themes)) {
    const names = Object.keys(tokens);
    const missing = expected.filter((name) => !names.includes(name));
    const extra = names.filter((name) => !expected.includes(name));
    if (missing.length > 0 || extra.length > 0) {
      throw new Error(`Theme "${theme}": missing [${missing.join(', ')}], unknown [${extra.join(', ')}]`);
    }
  }
};

/** Tailwind registers the utilities (`bg-accent`, `rounded-md`…) from `@theme`; each theme overrides the variables. */
const renderThemeBlock = ({ radius, themes }) =>
  `@theme static {\n${colorLines(themes[DEFAULT_THEME], '  ')}\n${radiusLines(radius, '  ')}\n}`;

/** Web: `data-theme="<theme>"` (or the `dark` / `light` class) on any element themes its subtree. */
export const renderWebCss = (tokens) => {
  const blocks = Object.entries(tokens.themes).map(([theme, colors]) => {
    const selectors = [`[data-theme='${theme}']`];
    if (theme === DEFAULT_THEME) selectors.unshift(':root');
    if (BUILT_IN_THEMES.includes(theme)) selectors.push(`.${theme}`);
    const scheme = DARK_THEMES.includes(theme) ? 'dark' : 'light';
    return `${selectors.join(',\n')} {\n  color-scheme: ${scheme};\n${colorLines(colors, '  ')}\n}`;
  });
  return `${[renderThemeBlock(tokens), ...blocks].join('\n\n')}\n`;
};

/**
 * React Native (Uniwind): one `@variant` per theme. Extra themes also go in `extraThemes` of `metro.config.js`; their
 * variant is declared here too, because Uniwind compiles this file before it writes its own (with the same selector).
 */
export const renderNativeCss = (tokens) => {
  const variants = Object.entries(tokens.themes).map(
    ([theme, colors]) => `    @variant ${theme} {\n${colorLines(colors, '      ')}\n    }`,
  );
  const declarations = listThemes(tokens).extra.map(
    (theme) => `@custom-variant ${theme} (&:where(.${theme}, .${theme} *));\n`,
  );
  return `${declarations.join('')}\n${renderThemeBlock(tokens)}\n\n@layer theme {\n  :root {\n${variants.join('\n\n')}\n  }\n}\n`;
};

export const listThemes = ({ themes }) => {
  const all = Object.keys(themes);
  return { all, extra: all.filter((theme) => !BUILT_IN_THEMES.includes(theme)) };
};
