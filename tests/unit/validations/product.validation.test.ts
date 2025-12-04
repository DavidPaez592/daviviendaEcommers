import { describe, it, expect } from 'vitest'
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from '@/core/validations/product.validation'

describe('Product Validations', () => {
  describe('createProductSchema', () => {
    it('should validate a valid product', () => {
      const validProduct = {
        name: 'MacBook Pro',
        description: 'Laptop profesional',
        price: 2500000,
        stock: 10,
        imageUrl: 'https://example.com/image.jpg',
        category: 'Laptops',
        isActive: true,
      }

      const result = createProductSchema.safeParse(validProduct)
      expect(result.success).toBe(true)
    })

    it('should reject product with short name', () => {
      const invalidProduct = {
        name: 'AB', // Menos de 3 caracteres
        price: 2500000,
        stock: 10,
      }

      const result = createProductSchema.safeParse(invalidProduct)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('al menos 3 caracteres')
      }
    })

    it('should reject product with negative price', () => {
      const invalidProduct = {
        name: 'MacBook Pro',
        price: -100,
        stock: 10,
      }

      const result = createProductSchema.safeParse(invalidProduct)
      expect(result.success).toBe(false)
    })

    it('should reject product with negative stock', () => {
      const invalidProduct = {
        name: 'MacBook Pro',
        price: 2500000,
        stock: -5,
      }

      const result = createProductSchema.safeParse(invalidProduct)
      expect(result.success).toBe(false)
    })

    it('should reject product with invalid image URL', () => {
      const invalidProduct = {
        name: 'MacBook Pro',
        price: 2500000,
        stock: 10,
        imageUrl: 'not-a-url',
      }

      const result = createProductSchema.safeParse(invalidProduct)
      expect(result.success).toBe(false)
    })

    it('should accept product without optional fields', () => {
      const minimalProduct = {
        name: 'MacBook Pro',
        price: 2500000,
        stock: 10,
      }

      const result = createProductSchema.safeParse(minimalProduct)
      expect(result.success).toBe(true)
    })
  })

  describe('updateProductSchema', () => {
    it('should allow partial updates', () => {
      const partialUpdate = {
        price: 3000000,
      }

      const result = updateProductSchema.safeParse(partialUpdate)
      expect(result.success).toBe(true)
    })

    it('should validate updated fields', () => {
      const invalidUpdate = {
        price: -100, // Precio negativo
      }

      const result = updateProductSchema.safeParse(invalidUpdate)
      expect(result.success).toBe(false)
    })
  })

  describe('productQuerySchema', () => {
    it('should validate query with filters', () => {
      const query = {
        category: 'Laptops',
        search: 'MacBook',
        minPrice: 1000000,
        maxPrice: 5000000,
        limit: 20,
        offset: 0,
      }

      const result = productQuerySchema.safeParse(query)
      expect(result.success).toBe(true)
    })

    it('should apply default values', () => {
      const query = {}

      const result = productQuerySchema.safeParse(query)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.limit).toBe(20)
        expect(result.data.offset).toBe(0)
      }
    })

    it('should reject limit > 100', () => {
      const query = {
        limit: 150,
      }

      const result = productQuerySchema.safeParse(query)
      expect(result.success).toBe(false)
    })
  })
})
