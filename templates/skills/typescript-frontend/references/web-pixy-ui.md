# Web styling ({{webAppPath}}) — pixy-ui + Tailwind CSS

- Build UI from **pixy-ui** components (`Button`, `Card`, `Dialog`, `TextField`, `Typography`…). Before using one, read its
  page at https://ui.pixydev.net (private: it needs an account). Do not guess props: if you cannot open it, read the types.
{{webPixyUiRules}}
- In pages and module components, use `className` only for **layout** (flex, grid, gap, margin, width, visibility).
  No colors, font sizes, borders or hard-coded palette classes (`neutral-950`).
- Look and feel lives in the shared components, using the pixy-ui tokens (`bg-background`, `bg-surface`,
  `text-foreground`, `text-muted`, `bg-accent`, `text-danger-text`, `border-border`…), never raw palette colors.
- `Tooltip` needs `Tooltip.Provider`, and `toast()` needs `Toaster`: put each one once, in `src/app/layout.tsx`.

## Theme

Themes: `light` (default), `dark` and `ocean`. Set `data-theme="dark"` on `<html>`, or on an element to change only that
part. To change a token, redefine its variable in `{{webAppPath}}/src/app/globals.css`, after the imports
(`:root { --color-accent: … }`), never in components. When the project also has a mobile app, keep both palettes in sync.
