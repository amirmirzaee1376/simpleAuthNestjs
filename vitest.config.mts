import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    swc.vite({
      module: {
        type: 'es6',
      },
    }),
  ],

  test: {
    environment: 'node',
    globals: true,

    include: [
      'src/**/*.test.ts',
      'src/**/*.spec.ts',
    ],

    setupFiles: ['./src/tests/setup/test-env.ts'],

    clearMocks: true,
    restoreMocks: true,
    mockReset: true,

    testTimeout: 30000,
    hookTimeout: 30000,

    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
  },
})