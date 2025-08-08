import React from 'react';
const InvoiceView: React.FC = ({ }) => {
    return (
        <div className="invoice-view">
            <div className="invoice-header">
                <h1>Invoice #invoiceData.invoiceNumber</h1>
                <p>Date: invoiceData.date</p>
                <p>Customer: invoiceData.customerName</p>
            </div>

            <div className="invoice-items">
                <h2>Items</h2>
                <ul>
                    {/* {items.map((item, index) => ( */}
                        <li>
                            <span>item.name</span>
                            <span>item.quantity</span>
                            <span>item.price</span>
                        </li>
                    {/* ))} */}
                </ul>
            </div>
            <div className="invoice-total">
                <h2>Total</h2>
                <p>total</p>
            </div>
        </div>
    );
};

export default InvoiceView;
