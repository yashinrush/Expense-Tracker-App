import { Platform } from 'react-native';

// Format currency values beautifully based on code (e.g. $, €, ₹, £)
export const formatCurrency = (amount: number, currencyCode: string = 'USD'): string => {
  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    INR: '₹',
    GBP: '£',
  };

  const symbol = currencySymbols[currencyCode] || '$';
  
  // Format to 2 decimal places with commas
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${symbol}${formatted}`;
};

// Export to CSV helper - creates csv text string and saves or shares
export const exportToCSV = (transactions: any[]): string => {
  const headers = ['Date', 'Type', 'Category', 'Merchant', 'Amount', 'Payment Method', 'Notes'];
  const rows = transactions.map(tx => [
    tx.date || '',
    tx.type || '',
    tx.category_name || 'Others',
    tx.merchant || '',
    tx.amount || 0,
    tx.payment_method || '',
    tx.notes || ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  return csvContent;
};

// Export to PDF helper - Returns basic HTML mockup that can be printed
export const exportToPDFHTML = (transactions: any[], currencyCode: string = 'USD'): string => {
  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    INR: '₹',
    GBP: '£',
  };
  const symbol = currencySymbols[currencyCode] || '$';

  const rowsHTML = transactions.map(tx => `
    <tr style="border-bottom: 1px solid #ddd;">
      <td style="padding: 8px;">${tx.date}</td>
      <td style="padding: 8px; text-transform: uppercase;">${tx.type}</td>
      <td style="padding: 8px;">${tx.category_name || 'Others'}</td>
      <td style="padding: 8px;">${tx.merchant}</td>
      <td style="padding: 8px; text-align: right; color: ${tx.type === 'expense' ? '#d9534f' : '#5cb85c'}; font-weight: bold;">
        ${tx.type === 'expense' ? '-' : '+'}${symbol}${parseFloat(tx.amount).toFixed(2)}
      </td>
      <td style="padding: 8px;">${tx.payment_method}</td>
    </tr>
  `).join('');

  return `
    <html>
      <head>
        <title>Expense Tracker Statement</title>
        <style>
          body { font-family: sans-serif; padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background-color: #f2f2f2; padding: 10px; text-align: left; }
        </style>
      </head>
      <body>
        <h1>Expense Tracker - Financial Report</h1>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Merchant</th>
              <th>Amount</th>
              <th>Method</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHTML}
          </tbody>
        </table>
      </body>
    </html>
  `;
};
