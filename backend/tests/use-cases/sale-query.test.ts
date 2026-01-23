/**
 * Sale Query Use Cases Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GetSaleUseCase } from '@/use-cases/GetSale';
import { ListSalesUseCase } from '@/use-cases/ListSales';
import { ISaleRepository } from '@/repositories/ISaleRepository';
import { Sale } from '@/entities/Sale';

/**
 * Test suite for GetSale use case
 *
 * Tests sale retrieval workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('GetSaleUseCase', () => {
  let useCase: GetSaleUseCase;
  let mockRepository: ISaleRepository;

  /**
   * Setup: Create mocked Sale Repository
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock repository
    mockRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      delete: vi.fn(),
      exists: vi.fn(),
      findByUserId: vi.fn(),
    } as unknown as ISaleRepository;

    useCase = new GetSaleUseCase(mockRepository);
  });

  /**
   * Test: Get sale by ID
   */
  describe('execute', () => {
    it('should return sale with items when it exists', async () => {
      // Arrange
      const saleId = 'sale-123';
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 60,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 2,
            price: 15,
          },
          {
            id: 'item-2',
            saleId: saleId,
            productId: 'prod-2',
            quantity: 1,
            price: 30,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.id).toBe(saleId);
      expect(result?.userId).toBe('user-123');
      expect(result?.total).toBe(60);
      expect(result?.items).toHaveLength(2);
      expect(result?.items[0].productId).toBe('prod-1');
      expect(result?.items[0].quantity).toBe(2);
      expect(result?.items[1].productId).toBe('prod-2');
      expect(result?.items[1].quantity).toBe(1);
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(saleId);
    });

    it('should return null when sale does not exist', async () => {
      // Arrange
      const saleId = 'nonexistent';
      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeNull();
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(saleId);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const saleId = 'sale-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.findById = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(saleId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
    });

    it('should handle sales with different totals', async () => {
      // Arrange
      const totals = [0, 10.5, 100, 9999.99];

      for (const total of totals) {
        const saleId = `sale-${total}`;
        const existingSale = Sale.fromObject({
          id: saleId,
          userId: 'user-123',
          total,
          createdAt: new Date(),
          items: [
            {
              id: 'item-1',
              saleId: saleId,
              productId: 'prod-1',
              quantity: 1,
              price: total,
            },
          ],
        });

        mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

        // Act
        const result = await useCase.execute(saleId);

        // Assert
        expect(result).toBeInstanceOf(Sale);
        expect(result?.total).toBe(total);
        expect(mockRepository.findById).toHaveBeenCalledWith(saleId);
        mockRepository.findById.mockClear();
      }
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should return sale with all business methods available', async () => {
      // Arrange
      const saleId = 'sale-business';
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 60,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 2,
            price: 15,
          },
          {
            id: 'item-2',
            saleId: saleId,
            productId: 'prod-2',
            quantity: 1,
            price: 30,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.getTotalItems()).toBe(3);
      expect(result?.containsProduct('prod-1')).toBe(true);
      expect(result?.containsProduct('prod-2')).toBe(true);
      expect(result?.containsProduct('prod-3')).toBe(false);
      expect(result?.getProductIds()).toEqual(['prod-1', 'prod-2']);
      expect(result?.getItemByProductId('prod-1')).toBeDefined();
      expect(result?.getItemByProductId('prod-1')?.quantity).toBe(2);
    });

    it('should return sale with single item', async () => {
      // Arrange
      const saleId = 'sale-single';
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 15,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 1,
            price: 15,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.getTotalItems()).toBe(1);
      expect(result?.containsProduct('prod-1')).toBe(true);
    });

    it('should return sale with multiple quantities of same product', async () => {
      // Arrange
      const saleId = 'sale-multiple';
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 75,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 5,
            price: 15,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.getTotalItems()).toBe(5);
      expect(result?.getItemByProductId('prod-1')?.quantity).toBe(5);
    });
  });

  /**
   * Test: Edge cases
   */
  describe('edge cases', () => {
    it('should handle empty string ID', async () => {
      // Arrange
      const saleId = '';
      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeNull();
      expect(mockRepository.findById).toHaveBeenCalledWith('');
    });

    it('should handle special characters in ID', async () => {
      // Arrange
      const saleId = 'sale-with-special-chars-123';
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 15,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 1,
            price: 15,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.id).toBe(saleId);
      expect(mockRepository.findById).toHaveBeenCalledWith(saleId);
    });

    it('should handle sale with zero total (edge case)', async () => {
      // Arrange
      const saleId = 'sale-zero';
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 0,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 1,
            price: 0,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.total).toBe(0);
    });
  });

  /**
   * Test: Timestamps
   */
  describe('timestamps', () => {
    it('should preserve original timestamps', async () => {
      // Arrange
      const saleId = 'sale-timestamp';
      const createdAt = new Date('2024-01-01T10:30:00');
      const existingSale = Sale.fromObject({
        id: saleId,
        userId: 'user-123',
        total: 60,
        createdAt,
        items: [
          {
            id: 'item-1',
            saleId: saleId,
            productId: 'prod-1',
            quantity: 2,
            price: 15,
          },
        ],
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingSale);

      // Act
      const result = await useCase.execute(saleId);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result?.createdAt).toEqual(createdAt);
    });
  });
});

/**
 * Test suite for ListSales use case
 *
 * Tests sale listing workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('ListSalesUseCase', () => {
  let useCase: ListSalesUseCase;
  let mockRepository: ISaleRepository;

  /**
   * Setup: Create mocked Sale Repository
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock repository
    mockRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      delete: vi.fn(),
      exists: vi.fn(),
      findByUserId: vi.fn(),
    } as unknown as ISaleRepository;

    useCase = new ListSalesUseCase(mockRepository);
  });

  /**
   * Test: List sales
   */
  describe('execute', () => {
    it('should return empty array when no sales exist', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toEqual([]);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return array of sales with items', async () => {
      // Arrange
      const sales = [
        Sale.fromObject({
          id: 'sale-1',
          userId: 'user-1',
          total: 60,
          createdAt: new Date(),
          items: [
            {
              id: 'item-1',
              saleId: 'sale-1',
              productId: 'prod-1',
              quantity: 2,
              price: 15,
            },
            {
              id: 'item-2',
              saleId: 'sale-1',
              productId: 'prod-2',
              quantity: 1,
              price: 30,
            },
          ],
        }),
        Sale.fromObject({
          id: 'sale-2',
          userId: 'user-2',
          total: 45,
          createdAt: new Date(),
          items: [
            {
              id: 'item-3',
              saleId: 'sale-2',
              productId: 'prod-3',
              quantity: 3,
              price: 15,
            },
          ],
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(sales);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Sale);
      expect(result[1]).toBeInstanceOf(Sale);
      expect(result[0].id).toBe('sale-1');
      expect(result[1].id).toBe('sale-2');
      expect(result[0].items).toHaveLength(2);
      expect(result[1].items).toHaveLength(1);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return single sale in array', async () => {
      // Arrange
      const sales = [
        Sale.fromObject({
          id: 'sale-1',
          userId: 'user-1',
          total: 60,
          createdAt: new Date(),
          items: [
            {
              id: 'item-1',
              saleId: 'sale-1',
              productId: 'prod-1',
              quantity: 2,
              price: 15,
            },
          ],
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(sales);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('sale-1');
      expect(result[0].total).toBe(60);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return all sales regardless of user', async () => {
      // Arrange
      const sales = [
        Sale.fromObject({
          id: 'sale-1',
          userId: 'user-1',
          total: 15,
          createdAt: new Date(),
          items: [
            {
              id: 'item-1',
              saleId: 'sale-1',
              productId: 'prod-1',
              quantity: 1,
              price: 15,
            },
          ],
        }),
        Sale.fromObject({
          id: 'sale-2',
          userId: 'user-2',
          total: 30,
          createdAt: new Date(),
          items: [
            {
              id: 'item-2',
              saleId: 'sale-2',
              productId: 'prod-2',
              quantity: 2,
              price: 15,
            },
          ],
        }),
        Sale.fromObject({
          id: 'sale-3',
          userId: 'user-1',
          total: 45,
          createdAt: new Date(),
          items: [
            {
              id: 'item-3',
              saleId: 'sale-3',
              productId: 'prod-3',
              quantity: 3,
              price: 15,
            },
          ],
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(sales);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(3);
      expect(result.some((s) => s.userId === 'user-1')).toBe(true);
      expect(result.some((s) => s.userId === 'user-2')).toBe(true);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const repositoryError = new Error('Database connection failed');
      mockRepository.findAll = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    /**
     * Test: Business logic
     */
    describe('business logic', () => {
      it('should return sales with all business methods available', async () => {
        // Arrange
        const sales = [
          Sale.fromObject({
            id: 'sale-1',
            userId: 'user-1',
            total: 60,
            createdAt: new Date(),
            items: [
              {
                id: 'item-1',
                saleId: 'sale-1',
                productId: 'prod-1',
                quantity: 2,
                price: 15,
              },
              {
                id: 'item-2',
                saleId: 'sale-1',
                productId: 'prod-2',
                quantity: 1,
                price: 30,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-2',
            userId: 'user-2',
            total: 15,
            createdAt: new Date(),
            items: [
              {
                id: 'item-3',
                saleId: 'sale-2',
                productId: 'prod-3',
                quantity: 1,
                price: 15,
              },
            ],
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result[0].getTotalItems()).toBe(3);
        expect(result[1].getTotalItems()).toBe(1);
        expect(result[0].containsProduct('prod-1')).toBe(true);
        expect(result[1].containsProduct('prod-3')).toBe(true);
        expect(result[0].getProductIds()).toEqual(['prod-1', 'prod-2']);
      });

      it('should calculate totals correctly across all sales', async () => {
        // Arrange
        const sales = [
          Sale.fromObject({
            id: 'sale-1',
            userId: 'user-1',
            total: 100,
            createdAt: new Date(),
            items: [
              {
                id: 'item-1',
                saleId: 'sale-1',
                productId: 'prod-1',
                quantity: 2,
                price: 50,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-2',
            userId: 'user-2',
            total: 200,
            createdAt: new Date(),
            items: [
              {
                id: 'item-2',
                saleId: 'sale-2',
                productId: 'prod-2',
                quantity: 4,
                price: 50,
              },
            ],
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        const grandTotal = result.reduce((sum, sale) => sum + sale.total, 0);
        expect(grandTotal).toBe(300);
      });
    });

    /**
     * Test: Large datasets
     */
    describe('large datasets', () => {
      it('should handle large number of sales', async () => {
        // Arrange
        const sales: Sale[] = [];
        for (let i = 1; i <= 100; i++) {
          sales.push(
            Sale.fromObject({
              id: `sale-${i}`,
              userId: `user-${i}`,
              total: i * 10,
              createdAt: new Date(),
              items: [
                {
                  id: `item-${i}`,
                  saleId: `sale-${i}`,
                  productId: `prod-${i}`,
                  quantity: i,
                  price: 10,
                },
              ],
            })
          );
        }

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(100);
        expect(result[0].id).toBe('sale-1');
        expect(result[99].id).toBe('sale-100');
      });

      it('should preserve order from repository', async () => {
        // Arrange
        const sales = [
          Sale.fromObject({
            id: 'sale-3',
            userId: 'user-3',
            total: 30,
            createdAt: new Date(),
            items: [
              {
                id: 'item-3',
                saleId: 'sale-3',
                productId: 'prod-3',
                quantity: 1,
                price: 30,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-1',
            userId: 'user-1',
            total: 10,
            createdAt: new Date(),
            items: [
              {
                id: 'item-1',
                saleId: 'sale-1',
                productId: 'prod-1',
                quantity: 1,
                price: 10,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-2',
            userId: 'user-2',
            total: 20,
            createdAt: new Date(),
            items: [
              {
                id: 'item-2',
                saleId: 'sale-2',
                productId: 'prod-2',
                quantity: 1,
                price: 20,
              },
            ],
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result[0].id).toBe('sale-3');
        expect(result[1].id).toBe('sale-1');
        expect(result[2].id).toBe('sale-2');
      });
    });

    /**
     * Test: Edge cases
     */
    describe('edge cases', () => {
      it('should handle sales with varying numbers of items', async () => {
        // Arrange
        const sales = [
          Sale.fromObject({
            id: 'sale-1',
            userId: 'user-1',
            total: 15,
            createdAt: new Date(),
            items: [
              {
                id: 'item-1',
                saleId: 'sale-1',
                productId: 'prod-1',
                quantity: 1,
                price: 15,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-2',
            userId: 'user-2',
            total: 150,
            createdAt: new Date(),
            items: [
              {
                id: 'item-2',
                saleId: 'sale-2',
                productId: 'prod-2',
                quantity: 10,
                price: 15,
              },
            ],
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(2);
        expect(result[0].getTotalItems()).toBe(1);
        expect(result[1].getTotalItems()).toBe(10);
      });

      it('should handle sales with different price ranges', async () => {
        // Arrange
        const sales = [
          Sale.fromObject({
            id: 'sale-1',
            userId: 'user-1',
            total: 0.99,
            createdAt: new Date(),
            items: [
              {
                id: 'item-1',
                saleId: 'sale-1',
                productId: 'prod-1',
                quantity: 1,
                price: 0.99,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-2',
            userId: 'user-2',
            total: 9999.99,
            createdAt: new Date(),
            items: [
              {
                id: 'item-2',
                saleId: 'sale-2',
                productId: 'prod-2',
                quantity: 1,
                price: 9999.99,
              },
            ],
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(2);
        expect(result[0].total).toBe(0.99);
        expect(result[1].total).toBe(9999.99);
      });
    });

    /**
     * Test: Timestamps
     */
    describe('timestamps', () => {
      it('should preserve original timestamps', async () => {
        // Arrange
        const date1 = new Date('2024-01-01');
        const date2 = new Date('2024-06-15');
        const sales = [
          Sale.fromObject({
            id: 'sale-1',
            userId: 'user-1',
            total: 15,
            createdAt: date1,
            items: [
              {
                id: 'item-1',
                saleId: 'sale-1',
                productId: 'prod-1',
                quantity: 1,
                price: 15,
              },
            ],
          }),
          Sale.fromObject({
            id: 'sale-2',
            userId: 'user-2',
            total: 30,
            createdAt: date2,
            items: [
              {
                id: 'item-2',
                saleId: 'sale-2',
                productId: 'prod-2',
                quantity: 2,
                price: 15,
              },
            ],
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(sales);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result[0].createdAt).toEqual(date1);
        expect(result[1].createdAt).toEqual(date2);
      });
    });
  });
});
