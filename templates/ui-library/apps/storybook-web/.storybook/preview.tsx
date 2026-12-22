import { withThemeByDataAttribute } from '@storybook/addon-themes';
import type { Preview } from '@storybook/react-vite';
import THEMES from '{{scope}}/theme/themes.json';
import './preview.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    // The theme sets the background.
    backgrounds: { disable: true },
  },
  decorators: [
    withThemeByDataAttribute({
      themes: Object.fromEntries(THEMES.all.map((theme) => [theme, theme])),
      defaultTheme: 'light',
      attributeName: 'data-theme',
    }),
  ],
};

export default preview;
