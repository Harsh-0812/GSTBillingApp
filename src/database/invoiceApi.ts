import { getDb } from './db';

export interface Invoice {
  id?: number;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  date: string;
  subTotal: number;
  cgstTotal: number;
  sgstTotal: number;
  grandTotal: number;
}

export interface InvoiceItem {
  id?: number;
  invoiceId: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  gstSlab: number;
  subTotal: number;
}

export const getDashboardStats = async () => {
  const db = await getDb();
  const today = new Date().toISOString().split('T')[0];
  const todaySales = await db.getFirstAsync<{total: number}>(
    'SELECT SUM(grandTotal) as total FROM Invoices WHERE date LIKE ?',
    [`${today}%`]
  );
  const monthlySales = await db.getFirstAsync<{total: number}>(
    'SELECT SUM(grandTotal) as total FROM Invoices WHERE date LIKE ?',
    [`${today.substring(0, 7)}%`]
  );
  const totalInvoicesRow = await db.getFirstAsync<{count: number}>(
    'SELECT COUNT(*) as count FROM Invoices'
  );
  return {
    todaySales: todaySales?.total || 0,
    monthlySales: monthlySales?.total || 0,
    totalInvoices: totalInvoicesRow?.count || 0
  };
};

export const saveInvoice = async (invoice: Invoice, items: InvoiceItem[]) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'INSERT INTO Invoices (invoiceNumber, customerName, customerPhone, date, subTotal, cgstTotal, sgstTotal, grandTotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [invoice.invoiceNumber, invoice.customerName, invoice.customerPhone, invoice.date, invoice.subTotal, invoice.cgstTotal, invoice.sgstTotal, invoice.grandTotal]
    );
    const invoiceId = result.lastInsertRowId;
    
    for (const item of items) {
      await db.runAsync(
        'INSERT INTO InvoiceItems (invoiceId, productId, productName, quantity, price, gstSlab, subTotal) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [invoiceId, item.productId, item.productName, item.quantity, item.price, item.gstSlab, item.subTotal]
      );
    }
  });
};

export const generateInvoiceNumber = async (): Promise<string> => {
  const db = await getDb();
  const res = await db.getFirstAsync<{count: number}>('SELECT COUNT(*) as count FROM Invoices');
  const nextNum = (res?.count || 0) + 1;
  const year = new Date().getFullYear();
  return `INV-${year}-${nextNum.toString().padStart(4, '0')}`;
};

export const getInvoices = async (): Promise<Invoice[]> => {
  const db = await getDb();
  return await db.getAllAsync<Invoice>('SELECT * FROM Invoices ORDER BY id DESC');
};

export const getInvoiceItems = async (invoiceId: number): Promise<InvoiceItem[]> => {
  const db = await getDb();
  return await db.getAllAsync<InvoiceItem>('SELECT * FROM InvoiceItems WHERE invoiceId = ?', [invoiceId]);
};
