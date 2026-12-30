# Mobile styling ({{mobileAppPath}}) — pixy-ui + Uniwind

- Use **pixy-ui** components (`Button`, `Card`, `Dialog`, `TextField`, `Typography`, `Screen`, `Sheet`…). Before using one,
  read its page at https://ui.pixydev.net (private: it needs an account). Do not guess props: if you cannot open it, read
  the types.
{{mobilePixyUiRules}}
- Style with **Uniwind** `className` (`contentContainerClassName` on `ScrollView`). For a third-party component without
  `className`, wrap it once with `withUniwind(Component)` in `@common/components`.
- **Never** use `StyleSheet.create`, `style={…}`, `contentContainerStyle` or color constants.
- Module `className`s are for layout only (flex, gap, padding, margin, width). Colors come from the pixy-ui tokens
  (`bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `bg-accent`, `text-danger-text`…), and only inside
  shared components.
- `UIProvider` wraps the app in `src/app/_layout.tsx`. It already has `GestureHandlerRootView`, `SafeAreaProvider` and
  `KeyboardProvider`: never add another one. `toast()` needs `Toaster` once, inside `UIProvider`.
- The app needs a development build (`expo run:ios` / `expo run:android`): Expo Go does not work.

## Theme

Themes: `light`, `dark` and `ocean`. Without a setting the app follows the device; change it with
`Uniwind.setTheme('dark')`. To change a token, redefine its variable in `{{mobileAppPath}}/src/global.css`, after the
imports, never in components. When the project also has a web app, keep both palettes in sync.
