/**
 * Vitest Configuration for Frontend Tests
 *
 * Test configuration for integration and unit tests in the frontend.
 * Supports testing API client, components, and utilities.
 *
 * Features:
 * - TypeScript support with path aliases
 * - jsdom environment for DOM and fetch API testing
 * - Coverage reporting with v8
 * - globals for describe, it, expect, etc.
 */

import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.config.{js,ts}',
        '**/*.d.ts',
        '.next/',
        'coverage/',
      ],
    },

    // Test timeout (integration tests may need more time)
    testTimeout: 10000,
    hookTimeout: 10000,
  },

  // Path aliases matching tsconfig.json
  resolve: {
    alias: {
      '@': resolve(__dirname, './'),
      '@/components': resolve(__dirname, './components'),
      '@/app': resolve(__dirname, './app'),
      '@/lib': resolve(__dirname, './lib'),
      '@/styles': resolve(__dirname, './styles'),
    },
  },
});
