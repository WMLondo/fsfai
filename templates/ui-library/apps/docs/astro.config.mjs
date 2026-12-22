// @ts-check
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [
    react(),
    starlight({
      title: '{{projectName}}',
      customCss: ['./src/styles/global.css'],
      sidebar: [
        { label: 'Start here', items: ['getting-started/react', 'getting-started/react-native', 'theming'] },
        { label: 'Components', items: [{ autogenerate: { directory: 'components' } }] },
      ],
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
