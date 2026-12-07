# Mobile styling ({{mobileAppPath}}) — HeroUI Native + Uniwind

- Use **HeroUI Native** components (`Button`, `Card`, `Chip`, `Dialog`, `TextField`, `Separator`, `Text`…) and the
  shared `Typography` (built on HeroUI `Text`, in `@common/components/typography`; create it there when the first one
  is needed). Docs: https://heroui.com/docs/native — or the HeroUI Native MCP server (`@heroui/native-mcp`).
- Style with **Uniwind** `className` (`contentContainerClassName` on `ScrollView`). For a third-party component without
  `className`, wrap it once with `withUniwind(Component)` in `@common/components`.
- **Never** use `StyleSheet.create`, `style={…}`, `contentContainerStyle` or color constants (`#dc2626`, `COLORS`).
  The only exception is the root `GestureHandlerRootView style={{ flex: 1 }}` in `src/app/_layout.tsx`, required by
  HeroUI Native.
- Module `className`s are for layout only (flex, gap, padding, margin, width). Colors come from HeroUI theme tokens
  (`bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `bg-accent`, `text-danger`, `bg-backdrop`,
  `text-link`, `bg-info`), and only inside shared components.
- HeroUI Native precedence: `style` beats `className`, and some properties are driven by Reanimated animated styles,
  which beat `className` too. A class that seems ignored is usually occupied by an animation: check the component's
  TypeScript definitions (hover `className`) or its docs/style source. Change it through the component's `animation`
  prop, or turn the animated style off with `isAnimatedStyleActive={false}` and style it with `className`. Never fall
  back to `style={…}` to win the precedence.
- The provider's dev info log is off (`HERO_UI_CONFIG.devInfo.stylingPrinciples: false` in
  `src/common/consts/hero-ui-config.constants.ts`); this reference replaces it.
- Provider order in `src/app/_layout.tsx`: `GestureHandlerRootView` (outermost, `flex: 1`) → `HeroUINativeProvider`
  (direct child) → the rest. Never nest a second `GestureHandlerRootView`.

## Theme

Override the HeroUI Native variables in `{{mobileAppPath}}/src/global.css`
(`@layer theme { :root { @variant light { … } @variant dark { … } } }`), never in components. Default values: the
MCP's `get_theme_variables` tool. HeroUI Native names differ from shadcn: `primary` → `accent`, `card`/`popover` →
`surface`/`overlay`, `muted-foreground` → `muted`, `destructive` → `danger`, `field` → `field-background`. When the
project also has a web app, keep both palettes in sync.
