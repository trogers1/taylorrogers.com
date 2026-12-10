import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['tests/live/**/*.live.test.ts'],
    testTimeout: 30_000,
  },
});
