import { defineConfig } from 'tsdown';

export default defineConfig(({ watch }) => ({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  dts: true,
  // One output file per module: keeps each `'use client'` and lets bundlers drop unused components.
  unbundle: true,
  // Storybook and the docs read `dist` while watching: do not empty it.
  clean: !watch,
}));
