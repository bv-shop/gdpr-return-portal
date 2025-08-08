import { useAtom } from "jotai";
// import { useParams, useLocation  } from "react-router-dom";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  loadableSelectedOrderAtom,
  ordersAtom2,
  selectedOrderIdAtom,
} from "../atoms";
import Spinner from "../components/Spinner";
import OrderDetails from "../components/OrderDetails";
import { string } from "yup";

// Parse the data back to an array

export const OrderDetail = () => {
  const { id: orderId } = useParams();
  // console.log("Order ID =>", orderId);
  // const storedOrderData = localStorage.getItem("order");

  // console.log('O r d e r =>', orderdata);
  // const location = useLocation();
  // const orderData = location.state ? location.state.orders : null;

  // console.log("Order Data =>", orderData);

  // const location = useLocation();
  // const searchParams = new URLSearchParams(location.search);
  // const orders = JSON.parse(searchParams.get("data"));

  // Now you can access the orders data passed as a query parameter
  // console.log("D E =>", orders);
  // Extract the ID from the 'id' field of orders
  // const id = orders.id.split('/').pop().split('?').shift();
  // console.log({id});

  // Convert the orderId to the same data type as id (string in this case)
  // const orderIdString = orderId.toString();

  // Create an array with the single orders object
  // const ordersArray = [orders];

  // Filter the data based on the orderId
  // const filteredData = ordersArray.filter(item => id === orderIdString);

  // console.log("FFF DATA =>", filteredData);

  const [orders] = useAtom(ordersAtom2);

  const order = orders.find((order) => {
    let legacyResourceId = order.id.split("/");
    let resorceIdWithKey = legacyResourceId[legacyResourceId.length - 1];
    let resorceIdWithKeyArray = resorceIdWithKey.split("?");
    let resorceId = resorceIdWithKeyArray[0];

    return resorceId === orderId;
  });

  if (!order) {
    return <div>Order not found</div>;
  }

  // const order = value.data; // previous code before ... 5-08-2023
  // const order = filteredData;

  return <OrderDetails {...order} />;
};

export default OrderDetail;
