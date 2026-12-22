# {{scope}}/theme

Single source of the design tokens. Edit `tokens.json` and run `build`: it generates the CSS of both platforms.

| Export | Use |
| --- | --- |
| `{{scope}}/theme/web.css` | Tailwind theme for the web. Already imported by `{{scope}}/react/styles.css`. |
| `{{scope}}/theme/native.css` | Uniwind theme. Already imported by `{{scope}}/react-native/styles.css`. |
| `{{scope}}/theme/themes.json` | `{ all, extra }`: `extra` goes in `extraThemes` of `metro.config.js`. |
| `{{scope}}/theme/tokens.json` | Raw tokens. |

To add a theme, add a key under `themes` with **every** token; the build fails if one is missing.
