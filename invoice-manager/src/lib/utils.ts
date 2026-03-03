import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency
export function formatCurrency(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Format date
export function formatDate(date: string | Date): string {
  if (typeof date === 'string') {
    date = new Date(date);
  }
  return date.toLocaleDateString('it-IT');
}

// Calculate total with tax
export function calculateTotalWithTax(subtotal: number, taxRate: number): number {
  return subtotal + (subtotal * taxRate) / 100;
}

// Calculate invoice total
export function calculateInvoiceTotal(items: Array<{ quantity: number; unitPrice: number; taxRate: number }>): { subtotal: number; taxAmount: number; total: number } {
  let subtotal = 0;
  let taxAmount = 0;

  for (const item of items) {
    const itemSubtotal = item.quantity * item.unitPrice;
    const itemTax = (itemSubtotal * item.taxRate) / 100;
    
    subtotal += itemSubtotal;
    taxAmount += itemTax;
  }

  const total = subtotal + taxAmount;

  return {
    subtotal,
    taxAmount,
    total
  };
}