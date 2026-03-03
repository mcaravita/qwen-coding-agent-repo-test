import { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Invoice Manager',
  description: 'A comprehensive invoice management system',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <div className="flex flex-col min-h-screen">
          <header className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">Invoice Manager</h1>
              <nav>
                <ul className="flex space-x-6">
                  <li><a href="/" className="text-gray-600 hover:text-gray-900">Dashboard</a></li>
                  <li><a href="/customers" className="text-gray-600 hover:text-gray-900">Customers</a></li>
                  <li><a href="/products" className="text-gray-600 hover:text-gray-900">Products</a></li>
                  <li><a href="/invoices" className="text-gray-600 hover:text-gray-900">Invoices</a></li>
                </ul>
              </nav>
            </div>
          </header>
          
          <main className="flex-grow">
            {children}
          </main>
          
          <footer className="bg-white border-t mt-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-gray-500 text-sm">
              © {new Date().getFullYear()} Invoice Manager. All rights reserved.
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}