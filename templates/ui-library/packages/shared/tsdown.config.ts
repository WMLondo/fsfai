import { defineConfig } from 'tsdown';

export default defineConfig(({ watch }) => ({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  dts: true,
  unbundle: true,
  // The other packages read `dist` while watching: do not empty it.
  clean: !watch,
}));
