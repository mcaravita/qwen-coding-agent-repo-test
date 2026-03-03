import { z } from 'zod';

// Customer validation schema
export const customerSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email address').max(255),
  vatNumber: z.string().min(1, 'VAT number is required').max(50),
  address: z.string().min(1, 'Address is required').max(255),
  city: z.string().min(1, 'City is required').max(100),
  zipCode: z.string().min(1, 'ZIP code is required').max(20),
  country: z.string().min(1, 'Country is required').max(100),
});

// Product validation schema
export const productSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, 'Product name is required').max(255),
  description: z.string().max(1000).optional().or(z.literal('')),
  price: z.number().positive('Price must be positive'),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100%'),
});

// Invoice validation schema
export const invoiceSchema = z.object({
  id: z.number().optional(),
  customerId: z.number().positive('Customer ID must be positive'),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format, expected YYYY-MM-DD'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format, expected YYYY-MM-DD'),
  totalAmount: z.number().nonnegative('Total amount cannot be negative'),
  status: z.enum(['draft', 'sent', 'paid', 'overdue'], {
    errorMap: () => ({ message: 'Invalid status' }),
  }),
});

// Invoice item validation schema
export const invoiceItemSchema = z.object({
  id: z.number().optional(),
  invoiceId: z.number().positive('Invoice ID must be positive'),
  productId: z.number().positive('Product ID must be positive'),
  quantity: z.number().positive('Quantity must be positive'),
  unitPrice: z.number().positive('Unit price must be positive'),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100%'),
  totalAmount: z.number().nonnegative('Total amount cannot be negative'),
});