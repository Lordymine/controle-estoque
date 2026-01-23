/**
 * Vitest Test Setup
 *
 * Global test configuration and utilities.
 * This file runs before all tests.
 */

import { beforeEach, afterEach, vi } from 'vitest';

/**
 * Mock fetch for API tests
 *
 * In real integration tests, you might want to use a real backend.
 * For unit tests, you can mock fetch responses here.
 */
beforeEach(() => {
  // Setup code that runs before each test
});

afterEach(() => {
  // Cleanup code that runs after each test
  vi.clearAllMocks();
});

/**
 * Global test utilities
 */
export const testUtils = {
  /**
   * Wait for async operations to complete
   */
  waitFor: (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),

  /**
   * Generate random test data
   */
  randomId: () => `test-${Math.random().toString(36).substring(7)}`,
};
