import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.mjs'],
    // The upgrade tests build git fixtures and spawn git many times; on GitHub's Windows runner single
    // tests land near the 5 s default and time out at random (T-0082).
    testTimeout: 30_000,
  },
})
