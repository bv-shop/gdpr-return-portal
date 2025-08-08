// import React from "react";
// import { format } from "date-fns";
// import { Link } from "react-router-dom";
// import ShipmentLine from "./ShipmentLine";
// import { Order as OrderType } from "gpc-shared-types";
// import ProductLine from "./ProductLine";

// export type OrderLineProps = OrderType;

// export const OrderLine = ({
//   id,
//   name,
//   total,
//   createdAt,
//   fulfillments,
//   items,
// }: OrderLineProps) => {
//   return (
//     <div className="gpc-returns__order-line">
//       <div className="order-line__header">
//         <div className="order-line__header-item">
//           <h4 className="title">Order</h4>
//           <p className="value">{name}</p>
//         </div>
//         <div className="order-line__header-item">
//           <h4 className="title">Date</h4>
//           <p className="value">{format(new Date(createdAt), "d MMMM yyyy")}</p>
//         </div>
//         <div className="order-line__header-item">
//           <h4 className="title">Total</h4>
//           <p className="value">
//             {total.currency} {total.amount}
//           </p>
//         </div>
//       </div>
//       <div className="order-line__controls">
//         <Link to={`/orders/${id}`} className="gpc-returns__button active">
//           View order details
//         </Link>
//         <Link
//           to={`/orders/${id}/return-cancel`}
//           className="gpc-returns__button"
//         >
//           Return or cancel item
//         </Link>
//       </div>
//       <div className="order-line__body">
//         {fulfillments && fulfillments.length > 0
//           ? fulfillments.map((fulfillment, index) => (
//               <ShipmentLine
//                 {...fulfillment}
//                 numberOfShipments={fulfillments.length}
//                 shipmentIndex={index + 1}
//                 key={fulfillment.id}
//               />
//             ))
//           : items.map((item) => <ProductLine {...item} key={item.id} />)}
//       </div>
//     </div>
//   );
// };

// export default OrderLine;

import React from "react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import ShipmentLine from "./ShipmentLine";
import { Order as OrderType } from "gpc-shared-types";
// import { Order as OrderType, Fulfillment, ProductItem } from "gpc-shared-types";
import ProductLine from "./ProductLine";

// export type OrderLineProps = OrderType;
// export type OrderLineProps = {
//   orders: OrderType;
// };

// interface OrderLineProps {
//   id: string;
//   name: string;
//   totalPriceV2: {
//     amount: string;
//     currencyCode: string;
//   };
//   processedAt: string;
//   fulfillmentStatus: string;
//   lineItems: Array<{
//     id: string;
//     title: string;
//     quantity: number;
//     originalTotalPrice: {
//       amount: string;
//       currencyCode: string;
//     };
//   }>;
//   orders: any; // Replace 'any' with the actual type of 'orders'
// }
// interface OrderLineProps {
//   id: string;
//   name: string;
//   totalPriceV2: {
//     amount: string;
//     currencyCode: string;
//   };
//   processedAt: string;
//   fulfillmentStatus: string;
//   lineItems: Array<{
//     id: string;
//     title: string;
//     quantity: number;
//     originalTotalPrice: {
//       amount: string;
//       currencyCode: string;
//     };
//   }>;
// }

interface OrderLineProps extends OrderType {}

const OrderLine: React.FC<OrderLineProps> = ({
  id,
  name,
  // currencyCode,
  totalPrice,
  processedAt,
  shippingAddress,
  subtotalPrice,
  totalShippingPrice,
  fulfillmentStatus,
  lineItems,
  totalTax
}: OrderLineProps) => {
  // const OrderLine: React.FC<OrderLineProps> = ({ orders,
  //   id,
  //   name,
  //   totalPriceV2,
  //   processedAt,
  //   fulfillmentStatus,
  //   lineItems,
  // }: OrderLineProps }) => {
  //   const {
  //     id,
  //     name,
  //     total,
  //     createdAt,
  //     fulfillments,
  //     items,
  //   } = order;
  // const OrderLine: React.FC<OrderLineProps> = ({
  //   id,
  //   name,
  //   totalPriceV2,
  //   processedAt,
  //   fulfillmentStatus,
  //   lineItems,
  //   orders, // Access 'orders' object here
  // }: OrderLineProps) => {
  // console.log("Order Details sdsd=>", orders);

  let legacyResourceId = id.split("/");
  let resorceIdWithKey = legacyResourceId[legacyResourceId.length - 1];
  let resorceIdWithKeyArray = resorceIdWithKey.split("?");
  let resorceId = resorceIdWithKeyArray[0];

  return (
    <div className="gpc-returns__order-line">
      <div className="order-line__header">
        <div className="order-line__header-item">
          <h4 className="title">Order</h4>
          <p className="value">{name}</p>
        </div>
        <div className="order-line__header-item">
          <h4 className="title">Date</h4>
          <p className="value">
            {format(new Date(processedAt), "d MMMM yyyy")}
          </p>
        </div>
        <div className="order-line__header-item">
          <h4 className="title">Total</h4>
          <p className="value">
            {totalPrice.currency} {totalPrice.amount}
          </p>
        </div>
      </div>
      <div className="order-line__controls">
        <Link
          to={`/orders/${resorceId}`}
          className="gpc-returns__button active"
        >
          {/* <Link to={{ pathname: `/orders/${resorceId}`, state: orders  }} className="gpc-returns__button active"> */}
          {/* <Link to={`/orders/${resorceId}?data=${JSON.stringify(orders)}`} className="gpc-returns__button active"> */}
          View order details
        </Link>
        <Link
          to={`/orders/${resorceId}/return-cancel`}
          className="gpc-returns__button"
        >
          Return or cancel item
        </Link>
      </div>
      <div className="order-line__body">
        {lineItems.edges.map((item: any) => (
          <ProductLine {...item.node} key={item.node.title} />
        ))}
      </div>
    </div>
  );
};

export default OrderLine;
