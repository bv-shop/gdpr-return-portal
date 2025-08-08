import { Order } from "gpc-shared-types";
import React from "react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import Box from "./Box";
import FulfillmentDetail from "./FulfillmentDetail";
import InvertBox from "./InvertBox";
import ProductLine from "./ProductLine";
import InvoiceView from "./InvoiceTemplate";
// export type OrderDetailsProps = Order & {};
export type OrderDetailsProps = Order;
// const orderdata = localStorage.getItem('order');
export const OrderDetails = (order: Order) => {
  // export const OrderDetails: React.FC<OrderDetailsProps> = (order: OrderDetailsProps) => {
  //   const { id, name, fulfillments, lineItems, shippingAddress, paymentDetails, subTotal, shippingTotal, totalDiscounts, totalTax, total } = order;

  // if (!data) {
  //   // Handle the case when data is null or not available
  //   return <div>Loading...</div>;
  // }

  console.log("Order Details =>", order);
  const printPDF = () => {
    const printWindow: any = window.open('', '_blank');
    printWindow.document.open();
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice</title>
          <style>
            /* Add your styles here */
          </style>
        </head>
        <body>
          <h1>Invoice</h1>
          <!-- Render invoiceData here -->
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const downloadPDF = () => {
    const htmlContent = `
      <html>
        <head>
          <title>Invoice</title>
          <style>
            /* Add your styles here */
          </style>
        </head>
        <body>
          <h1>Invoice</h1>
          <!-- Render invoiceData here -->
        </body>
      </html>
    `;
    const blob = new Blob([htmlContent], { type: 'text/html' }); // Corrected content type
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'invoice.pdf'; // Keep .pdf extension for user convenience
    a.style.display = 'none'; // Hide the anchor element
    document.body.appendChild(a); // Add anchor element to the DOM
    a.click(); // Trigger a click event on the anchor
    document.body.removeChild(a); // Remove the anchor element from the DOM
    URL.revokeObjectURL(url); // Release the URL object
  };
  let legacyResourceId = order.id.split("/");
  let resorceIdWithKey = legacyResourceId[legacyResourceId.length - 1];
  let resorceIdWithKeyArray = resorceIdWithKey.split("?");
  let resourceId = resorceIdWithKeyArray[0];
  return (
    <div className="gpc-returns__order-details">
      <Box>
        <div className="gpc-returns__box-header">
          <h3>Order {order?.name}</h3>
        </div>
        <div className="box__controls">
          {/* <Link
            to={`/orders/${resourceId}`}
            className="gpc-returns__button active"
          > */}
          <Link
            to={`/orders/${resourceId}`}
            className="gpc-returns__button active"
          >
            Download Invoice
          </Link>
          <Link
            to={`/orders/${order?.id}/resend`}
            className="gpc-returns__button"
          >
            Resend Order Email
          </Link>
          {/* <Link
            to={`/orders/${order?.id}/return-cancel`}
            className="gpc-returns__button"
          > */}
          <Link
            to={`/orders/${resourceId}/return-cancel`}
            className="gpc-returns__button"
          >
            Return or Cancel Item
          </Link>
        </div>
        <div className="box__body">
          {/* {order?.fulfillments &&
            order?.fulfillments.length > 0 &&
            order.fulfillments.map((fulfillment, index) => (
              <FulfillmentDetail
                {...fulfillment}
                key={fulfillment.id}
                fulfillmentIndex={index + 1}
                numberOfFulfillments={order.fulfillments.length}
              />
            ))} */}
          {/* {(!order?.fulfillments || order?.fulfillments.length === 0) && ( */}
          <InvertBox>
            <div className="box__body">
              {(order?.lineItems || []).edges?.map((item: any) => (
                <ProductLine key={item.node.title} {...item.node} />
              ))}

              <Box>
                <code>{order.meta}</code>
              </Box>
            </div>
          </InvertBox>
          {/* )} */}
        </div>
        <div className="gpc-returns__box-header">
          <h3>Order Details</h3>
        </div>
        {order?.shippingAddress != null && (
          <InvertBox>
            <div className="order-detail-row">
              <div className="order-detail-col">
                <div className="order-detail-header">Delivery Address</div>
                <div className="order-detail-item">
                  {`${order?.shippingAddress.firstName} ${order?.shippingAddress.lastName}`}
                </div>
                <div className="order-detail-item">
                  {order?.shippingAddress.address1}
                </div>
                <div className="order-detail-item">
                  {`${order?.shippingAddress.city.toUpperCase()}, ${order?.shippingAddress.province.toUpperCase()} ${order?.shippingAddress.zip
                    }`}
                </div>
                <div className="order-detail-item">
                  {order?.shippingAddress.country}
                </div>
              </div>
              <div className="order-detail-col">
                {/* <div className="order-detail-header">Payment Method</div>
                <div className="order-detail-item">
                  VISA {order?.paymentDetails.creditCardNumber}
                </div> */}
              </div>
              <div className="order-detail-col">
                <div className="order-detail-header">Order Summary</div>
                <div className="order-detail-item flex-item">
                  <div>Subtotal:</div>
                  <div>
                    {order?.subtotalPrice.currency}
                    {order?.subtotalPrice.amount}
                  </div>
                </div>
                <div className="order-detail-item flex-item">
                  <div>Standard delivery:</div>
                  <div>
                    {order?.totalShippingPrice.currency}
                    {order?.totalShippingPrice.amount}
                  </div>
                </div>
                {/* <div className="order-detail-item flex-item">
                  <div>Code applied:</div>
                  <div>
                    -{order?.totalDiscounts.currency}
                    {order?.totalDiscounts.amount}
                  </div>
                </div> */}
                <div className="order-detail-item flex-item">
                  <div>GST:</div>
                  <div>
                    {order?.totalTax.currency}
                    {order?.totalTax.amount}
                  </div>
                </div>
                <div className="order-detail-item flex-item total-item">
                  <div className="order-detail-header">Total:</div>
                  <div>
                    {order?.totalPrice.currency}
                    {order?.totalPrice.amount}
                  </div>
                </div>
              </div>
            </div>
          </InvertBox>
        )}
      </Box>
    </div>
  );
};

export default OrderDetails;
