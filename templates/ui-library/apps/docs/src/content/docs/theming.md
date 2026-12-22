---
title: Theming
description: Change the tokens, switch themes and add your own.
---

Both libraries read their colors and radii from `packages/theme/tokens.json`. The components only use tokens
(`bg-accent`, `text-muted`, `rounded-md`), so a new theme needs no component changes.

## Switch the theme

On the web, set `data-theme` on `<html>` or on any element to theme only that part:

```html
<html data-theme="dark"></html>
```

In React Native:

```tsx
import { Uniwind } from 'uniwind';

Uniwind.setTheme('dark'); // 'system' follows the device
```

## Add a theme

1. Add a key under `themes` in `tokens.json` with every token. The build fails if one is missing.
2. Run the build of `{{scope}}/theme`.
3. Restart Metro: new themes are registered through `extraThemes`.

## Override tokens in an app

Redefine the variables after importing the styles:

```css
@import '{{scope}}/react/styles.css';

:root {
  --color-accent: oklch(0.55 0.18 150);
}
```
