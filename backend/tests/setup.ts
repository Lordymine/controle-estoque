/**
 * Vitest Setup File
 *
 * This file runs before all tests.
 * Use it for global test configuration, mocks, and utilities.
 */

import { vi } from 'vitest';

// Mock Prisma Client for tests (will be replaced with real implementation in integration tests)
vi.mock('@infrastructure/database', () => ({
  prisma: {
    product: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    category: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    sale: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

// Global test utilities
global.testUtils = {
  // Helper to create mock dates
  mockDate: (date: string) => {
    vi.setSystemTime(new Date(date));
  },

  // Helper to reset all mocks
  resetAllMocks: () => {
    vi.clearAllMocks();
  },

  // Helper to restore real timers
  restoreRealTimers: () => {
    vi.useRealTimers();
  },
};

// Reset mocks after each test
afterEach(() => {
  vi.clearAllMocks();
});
