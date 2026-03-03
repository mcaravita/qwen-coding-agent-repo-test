import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import { DatabaseCustomer, DatabaseProduct, DatabaseInvoice, DatabaseInvoiceItem } from '@/types';

let db: Database;

// Initialize the database
export async function initializeDb() {
  // Open the database
  db = await open({
    filename: './invoice_manager.db',
    driver: sqlite3.Database,
  });

  // Create customers table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      vat_number TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      zip_code TEXT NOT NULL,
      country TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create products table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      tax_rate REAL NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create invoices table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      issue_date DATE NOT NULL,
      due_date DATE NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers (id)
    )
  `);

  // Create invoice_items table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      tax_rate REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (invoice_id) REFERENCES invoices (id),
      FOREIGN KEY (product_id) REFERENCES products (id)
    )
  `);

  return db;
}

// Customer operations
export async function getAllCustomers(): Promise<DatabaseCustomer[]> {
  return await db.all('SELECT * FROM customers ORDER BY created_at DESC');
}

export async function getCustomerById(id: number): Promise<DatabaseCustomer | undefined> {
  return await db.get('SELECT * FROM customers WHERE id = ?', id);
}

export async function createCustomer(customer: Omit<DatabaseCustomer, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const result = await db.run(
    'INSERT INTO customers (name, email, vat_number, address, city, zip_code, country) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [customer.name, customer.email, customer.vatNumber, customer.address, customer.city, customer.zipCode, customer.country]
  );
  return result.lastID;
}

export async function updateCustomer(id: number, customer: Partial<Omit<DatabaseCustomer, 'id' | 'createdAt' | 'updatedAt'>>): Promise<boolean> {
  const fields = Object.keys(customer);
  if (fields.length === 0) return false;

  const setClause = fields.map(field => `${snakeCase(field)} = ?`).join(', ');
  const values = fields.map(field => (customer as any)[field]);
  
  values.push(id); // Add ID for WHERE clause
  
  await db.run(`UPDATE customers SET ${setClause} WHERE id = ?`, values);
  return true;
}

export async function deleteCustomer(id: number): Promise<boolean> {
  // First delete related invoices and their items
  const invoices = await db.all('SELECT id FROM invoices WHERE customer_id = ?', id);
  for (const invoice of invoices) {
    await db.run('DELETE FROM invoice_items WHERE invoice_id = ?', invoice.id);
  }
  await db.run('DELETE FROM invoices WHERE customer_id = ?', id);
  
  // Then delete the customer
  const result = await db.run('DELETE FROM customers WHERE id = ?', id);
  return result.changes > 0;
}

// Product operations
export async function getAllProducts(): Promise<DatabaseProduct[]> {
  return await db.all('SELECT * FROM products ORDER BY created_at DESC');
}

export async function getProductById(id: number): Promise<DatabaseProduct | undefined> {
  return await db.get('SELECT * FROM products WHERE id = ?', id);
}

export async function createProduct(product: Omit<DatabaseProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const result = await db.run(
    'INSERT INTO products (name, description, price, tax_rate) VALUES (?, ?, ?, ?)',
    [product.name, product.description, product.price, product.taxRate]
  );
  return result.lastID;
}

export async function updateProduct(id: number, product: Partial<Omit<DatabaseProduct, 'id' | 'createdAt' | 'updatedAt'>>): Promise<boolean> {
  const fields = Object.keys(product);
  if (fields.length === 0) return false;

  const setClause = fields.map(field => `${snakeCase(field)} = ?`).join(', ');
  const values = fields.map(field => (product as any)[field]);
  
  values.push(id); // Add ID for WHERE clause
  
  await db.run(`UPDATE products SET ${setClause} WHERE id = ?`, values);
  return true;
}

export async function deleteProduct(id: number): Promise<boolean> {
  // Check if product is used in any invoice items
  const invoiceItems = await db.all('SELECT * FROM invoice_items WHERE product_id = ?', id);
  if (invoiceItems.length > 0) {
    throw new Error('Cannot delete product because it is used in one or more invoices');
  }
  
  const result = await db.run('DELETE FROM products WHERE id = ?', id);
  return result.changes > 0;
}

// Invoice operations
export async function getAllInvoices(): Promise<DatabaseInvoice[]> {
  return await db.all(`
    SELECT i.*, c.name AS customer_name
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    ORDER BY i.created_at DESC
  `);
}

export async function getInvoiceById(id: number): Promise<(DatabaseInvoice & { customer_name: string }) | undefined> {
  return await db.get(`
    SELECT i.*, c.name AS customer_name
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    WHERE i.id = ?
  `, id);
}

export async function getInvoicesByCustomerId(customerId: number): Promise<DatabaseInvoice[]> {
  return await db.all('SELECT * FROM invoices WHERE customer_id = ? ORDER BY created_at DESC', customerId);
}

export async function createInvoice(invoice: Omit<DatabaseInvoice, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const result = await db.run(
    'INSERT INTO invoices (customer_id, issue_date, due_date, total_amount, status) VALUES (?, ?, ?, ?, ?)',
    [invoice.customerId, invoice.issueDate, invoice.dueDate, invoice.totalAmount, invoice.status]
  );
  return result.lastID;
}

export async function updateInvoice(id: number, invoice: Partial<Omit<DatabaseInvoice, 'id' | 'createdAt' | 'updatedAt'>>): Promise<boolean> {
  const fields = Object.keys(invoice);
  if (fields.length === 0) return false;

  const setClause = fields.map(field => `${snakeCase(field)} = ?`).join(', ');
  const values = fields.map(field => (invoice as any)[field]);
  
  values.push(id); // Add ID for WHERE clause
  
  await db.run(`UPDATE invoices SET ${setClause} WHERE id = ?`, values);
  return true;
}

export async function deleteInvoice(id: number): Promise<boolean> {
  // Delete related invoice items first
  await db.run('DELETE FROM invoice_items WHERE invoice_id = ?', id);
  
  // Then delete the invoice
  const result = await db.run('DELETE FROM invoices WHERE id = ?', id);
  return result.changes > 0;
}

// Invoice item operations
export async function getAllInvoiceItems(): Promise<DatabaseInvoiceItem[]> {
  return await db.all(`
    SELECT ii.*, p.name AS product_name
    FROM invoice_items ii
    JOIN products p ON ii.product_id = p.id
    ORDER BY ii.created_at DESC
  `);
}

export async function getInvoiceItemsByInvoiceId(invoiceId: number): Promise<(DatabaseInvoiceItem & { product_name: string })[]> {
  return await db.all(`
    SELECT ii.*, p.name AS product_name
    FROM invoice_items ii
    JOIN products p ON ii.product_id = p.id
    WHERE ii.invoice_id = ?
    ORDER BY ii.created_at DESC
  `, invoiceId);
}

export async function createInvoiceItem(item: Omit<DatabaseInvoiceItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const result = await db.run(
    'INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, tax_rate, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
    [item.invoiceId, item.productId, item.quantity, item.unitPrice, item.taxRate, item.totalAmount]
  );
  return result.lastID;
}

export async function updateInvoiceItem(id: number, item: Partial<Omit<DatabaseInvoiceItem, 'id' | 'createdAt' | 'updatedAt'>>): Promise<boolean> {
  const fields = Object.keys(item);
  if (fields.length === 0) return false;

  const setClause = fields.map(field => `${snakeCase(field)} = ?`).join(', ');
  const values = fields.map(field => (item as any)[field]);
  
  values.push(id); // Add ID for WHERE clause
  
  await db.run(`UPDATE invoice_items SET ${setClause} WHERE id = ?`, values);
  return true;
}

export async function deleteInvoiceItem(id: number): Promise<boolean> {
  const result = await db.run('DELETE FROM invoice_items WHERE id = ?', id);
  return result.changes > 0;
}

// Helper function to convert camelCase to snake_case
function snakeCase(str: string): string {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

export { db };