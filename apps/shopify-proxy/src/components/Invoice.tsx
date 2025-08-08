import React from 'react';
import { Page, Document, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    backgroundColor: '#E4E4E4',
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
});

const Invoice: React.FC = ({ invoiceData }) => {
    // const LoginForm: React.FC = () => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text>Invoice Number: {invoiceData.invoice_number}</Text>
          <Text>Date: {invoiceData.date}</Text>
          <Text>Customer: {invoiceData.customer_name}</Text>
          
          <View style={{ marginTop: 20 }}>
            <Text>Description | Quantity | Unit Price | Total Price</Text>
            {invoiceData.items.map((item, index) => (
              <Text key={index}>
                {item.description} | {item.quantity} | ${item.unit_price} | ${item.total_price}
              </Text>
            ))}
          </View>

          <Text style={{ marginTop: 20 }}>Total Amount: ${invoiceData.total_amount}</Text>
        </View>
      </Page>
    </Document>
  );
};

export default Invoice;
