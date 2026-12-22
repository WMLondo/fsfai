---
title: React Native
description: Install the native components in an Expo app.
---

True Sheet and Keyboard Controller include native code, so the app needs a
[development build](https://docs.expo.dev/develop/development-builds/introduction/). Expo Go does not work.

```sh
npx expo install {{scope}}/react-native {{scope}}/theme uniwind tailwindcss react-native-reanimated react-native-worklets \
  react-native-gesture-handler react-native-safe-area-context react-native-screens react-native-svg \
  react-native-keyboard-controller @shopify/flash-list @lodev09/react-native-true-sheet
```

Import the styles in `global.css`, and `global.css` in the root of the app:

```css
@import 'tailwindcss';
@import 'uniwind';
@import '{{scope}}/theme/native.css';
@import '{{scope}}/react-native/styles.css';
```

Configure Metro:

```js
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');
const { extra } = require('{{scope}}/theme/themes.json');

module.exports = withUniwindConfig(getDefaultConfig(__dirname), {
  cssEntryFile: './global.css',
  extraThemes: extra,
});
```

Wrap the app once:

```tsx
import { UIProvider } from '{{scope}}/react-native';

export default function RootLayout() {
  return (
    <UIProvider>
      <Stack />
    </UIProvider>
  );
}
```
