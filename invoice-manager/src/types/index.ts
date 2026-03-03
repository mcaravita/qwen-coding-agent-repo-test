// Customer type
export interface Customer {
  id: number;
  name: string;
  email: string;
  vatNumber: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
  createdAt: Date;
  updatedAt: Date;
}

// Product type
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  taxRate: number;
  createdAt: Date;
  updatedAt: Date;
}

// Invoice type
export interface Invoice {
  id: number;
  customerId: number;
  issueDate: Date;
  dueDate: Date;
  totalAmount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  createdAt: Date;
  updatedAt: Date;
}

// InvoiceItem type
export interface InvoiceItem {
  id: number;
  invoiceId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Database entities
export interface DatabaseCustomer extends Omit<Customer, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseProduct extends Omit<Product, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseInvoice extends Omit<Invoice, 'issueDate' | 'dueDate' | 'createdAt' | 'updatedAt'> {
  issueDate: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseInvoiceItem extends Omit<InvoiceItem, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}