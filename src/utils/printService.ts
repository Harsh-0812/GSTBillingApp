import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Invoice, InvoiceItem } from '../database/invoiceApi';
import { getDb } from '../database/db';

export const generateInvoiceHtml = async (invoice: Invoice, items: InvoiceItem[]) => {
  const db = await getDb();
  const profile = await db.getFirstAsync<{businessName: string, gstin: string, address: string, phone: string}>('SELECT * FROM BusinessProfile WHERE id = 1');
  
  const bName = profile?.businessName || 'Business Name';
  const gstin = profile?.gstin || 'N/A';
  const address = profile?.address || '';
  const phone = profile?.phone || '';

  const itemsHtml = items.map(i => `
    <tr>
      <td>${i.productName}</td>
      <td>${i.quantity}</td>
      <td>${i.price.toFixed(2)}</td>
      <td>${i.gstSlab}%</td>
      <td>${i.subTotal.toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
        <style>
          body { font-family: 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif; text-align: center; color: #333; }
          .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, 0.15); font-size: 16px; line-height: 24px; text-align: left; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 1px solid #ddd; padding-bottom: 20px; }
          .b-name { font-size: 28px; font-weight: bold; margin: 0; }
          .details { display: flex; justify-content: space-between; margin-bottom: 20px; }
          table { width: 100%; line-height: inherit; text-align: left; border-collapse: collapse; }
          table td, table th { padding: 8px; border-bottom: 1px solid #eee; }
          table th { background: #f8f8f8; font-weight: bold; color: #333; }
          .total-section { margin-top: 20px; text-align: right; }
          .grand-total { font-size: 20px; font-weight: bold; margin-top: 10px; border-top: 2px solid #333; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="invoice-box">
          <div class="header">
            <h1 class="b-name">${bName}</h1>
            <p style="margin: 5px 0;">GSTIN: ${gstin}</p>
            <p style="margin: 5px 0;">${address} ${phone ? '| Ph: ' + phone : ''}</p>
            <h2 style="margin-top: 20px;">TAX INVOICE</h2>
          </div>
          
          <div class="details">
            <div>
              <strong>Bill To:</strong><br/>
              ${invoice.customerName}<br/>
              ${invoice.customerPhone ? `Ph: ${invoice.customerPhone}` : ''}
            </div>
            <div style="text-align: right;">
              <strong>Invoice #:</strong> ${invoice.invoiceNumber}<br/>
              <strong>Date:</strong> ${new Date(invoice.date).toLocaleDateString()}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>GST %</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="total-section">
            <p>Subtotal: &#8377;${invoice.subTotal.toFixed(2)}</p>
            <p>CGST: &#8377;${invoice.cgstTotal.toFixed(2)}</p>
            <p>SGST: &#8377;${invoice.sgstTotal.toFixed(2)}</p>
            <div class="grand-total">Grand Total: &#8377;${invoice.grandTotal.toFixed(2)}</div>
          </div>
          
          <div style="text-align: center; margin-top: 40px; font-size: 12px; color: #777;">
            Thank you for your business!
          </div>
        </div>
      </body>
    </html>
  `;
};

export const printInvoice = async (invoice: Invoice, items: InvoiceItem[]) => {
  try {
    const html = await generateInvoiceHtml(invoice, items);
    await Print.printAsync({ html });
  } catch (error) {
    console.error("Print Error", error);
  }
};

export const shareInvoiceAsPDF = async (invoice: Invoice, items: InvoiceItem[]) => {
  try {
    const html = await generateInvoiceHtml(invoice, items);
    const { uri } = await Print.printToFileAsync({ html, width: 612, height: 792 }); 
    await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
  } catch (error) {
    console.error("PDF Share Error", error);
  }
};
