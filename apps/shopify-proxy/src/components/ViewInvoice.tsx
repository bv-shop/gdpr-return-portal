import React from 'react';
import { PDFViewer } from '@react-pdf/renderer';
import Invoice from './Invoice';
const ViewInvoice: React.FC = () => {
  const invoiceData = {
    invoice_number: 'INV12345',
    date: '2023-08-28',
    customer_name: 'John Doe',
    items: [
      { description: 'Product A', quantity: 2, unit_price: 50, total_price: 100 },
      { description: 'Product B', quantity: 1, unit_price: 75, total_price: 75 },
    ],
    total_amount: 175,
  };

  return (
    <PDFViewer width="1000" height="600">
      <Invoice invoiceData={invoiceData} />
    </PDFViewer>
  );
};

export default ViewInvoice;
