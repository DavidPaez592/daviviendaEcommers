import { describe, it, expect } from 'vitest'
import {
  addToCartSchema,
  updateCartItemSchema,
} from '@/core/validations/cart.validation'

describe('Cart Validations', () => {
  describe('addToCartSchema', () => {
    it('should validate valid cart addition', () => {
      const validData = {
        productId: 'cm123456789',
        quantity: 2,
      }

      const result = addToCartSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject zero quantity', () => {
      const invalidData = {
        productId: 'cm123456789',
        quantity: 0,
      }

      const result = addToCartSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject negative quantity', () => {
      const invalidData = {
        productId: 'cm123456789',
        quantity: -5,
      }

      const result = addToCartSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should require quantity field', () => {
      const data = {
        productId: 'cm123456789',
      }

      const result = addToCartSchema.safeParse(data)
      expect(result.success).toBe(false)
    })
  })

  describe('updateCartItemSchema', () => {
    it('should validate quantity update', () => {
      const validData = {
        quantity: 5,
      }

      const result = updateCartItemSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject quantity less than 1', () => {
      const invalidData = {
        quantity: 0,
      }

      const result = updateCartItemSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })
  })
})
