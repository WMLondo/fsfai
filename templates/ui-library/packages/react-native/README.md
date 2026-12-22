# {{scope}}/react-native

React Native components styled with [Uniwind](https://docs.uniwind.dev) on unstyled primitives.

1. Install the package, `{{scope}}/theme` and the other peers with `npx expo install` (it picks the versions of your SDK). True Sheet and Keyboard
   Controller have native code: use a development build, not Expo Go.
2. `global.css`:

   ```css
   @import 'tailwindcss';
   @import 'uniwind';
   @import '{{scope}}/theme/native.css';
   @import '{{scope}}/react-native/styles.css';
   ```

3. `metro.config.js`: register the themes other than `light` and `dark`.

   ```js
   const { extra } = require('{{scope}}/theme/themes.json');

   module.exports = withUniwindConfig(config, { cssEntryFile: './global.css', extraThemes: extra });
   ```

4. Wrap the app once in `UIProvider` and switch themes with `Uniwind.setTheme('dark')`.

Need the behavior with your own look? Import the unstyled parts from `{{scope}}/react-native/primitives`.
