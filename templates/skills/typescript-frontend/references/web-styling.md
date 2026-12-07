# Web styling ({{webAppPath}}) — shadcn/ui + Tailwind CSS

- Build UI from shadcn components (`@/components/ui`) and the shared `Typography` components
  (`@/common/components/typography`: `Typography.H1`, `.Body`, `.Note`, `.Caption`, `.Link`…; create them there when
  the first one is needed). Add missing shadcn primitives with `{{execCommand}} shadcn add <name>` from `{{webAppPath}}`
  (answer **no** when it asks to overwrite existing files).
- In pages and module components, use `className` only for **layout** (flex, grid, gap, margin, width, visibility).
  No colors, font sizes, borders or hard-coded palette classes (`neutral-950`, `dark:…`).
- Look and feel lives in the shared components, using theme tokens (`text-foreground`, `text-muted-foreground`,
  `bg-card`, `bg-primary`, `destructive`…), never raw palette colors.
- To force a theme on one area (e.g. an always-dark panel), wrap it in `className="dark"` and keep using tokens.
- Merge classes with the `cn` helper from `@/common/lib/cn`.

## Theme

The palette lives in `{{webAppPath}}/src/app/globals.css` (shadcn CSS variables for `:root` and `.dark`). Change
colors there only, never in components. When the project also has a mobile app, keep both palettes in sync.
