import { defineConfig } from 'vitest/config';

// Pure logic only: components are checked on a device with apps/storybook-native.
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
