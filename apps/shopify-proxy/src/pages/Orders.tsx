import { useAtom } from "jotai";
import * as _ from "lodash";
import * as yup from "yup";
import { loadableOrdersAtom, ordersAtom2 } from "../atoms";
import Spinner from "../components/Spinner";
import OrderList from "../components/OrderList";

const searchFormSchema = yup.object({
  keyword: yup.string(),
});

export type SearchFormDataType = yup.InferType<typeof searchFormSchema>;
// console.log('Hello');
export const Orders = () => {
  const [value] = useAtom(ordersAtom2);
  console.log("Value =>", value);
  
  
  // if (value.state === "loading") {
  //   return <Spinner />;
  // }

  // if (value.state === "hasError") {
  //   return <div>Error: {(value.error as any).message}</div>;
  // }

  // const orders = value.data;

  return <OrderList orders={value} />;
};

export default Orders;
