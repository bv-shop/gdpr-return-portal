import { useAtom } from "jotai";
import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useParams } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { API, graphqlOperation } from "@aws-amplify/api";
import { orderCancelMutation } from "../graphql/mutations";
import {
  selectedOrderIdAtom,
  loadableSelectedOrderAtom,
  loadableCancelRasonsAtom,
  stepAtom,
  cancelResultAtom,
  selectedItemsAtom,
  ordersAtom2
} from "../atoms";
import Box from "../components/Box";
import Button from "../components/Button";
import Spinner from "../components/Spinner";
import ItemList from "../components/ItemList";
import Label from "../components/Label";
import OrderSelect from "../components/OrderSelect";
import { ResultHeader } from "../components/ResultHeader";
import Select from "../components/Select";
import Table from "../components/Table";
import TextArea from "../components/TextArea";
import TextField from "../components/TextField";
import { includes } from "lodash";

const schema = yup
  .object({
    reason: yup.string().required(),
    resolution: yup.string().required(),
    comments: yup.string(),
  })
  .required();

export const ReturnCancel = () => {
  const [intention, setIntention] = React.useState<"return" | "cancel">(
    "cancel"
  );
  const [selectedItems, setSelectedItems] = useAtom(selectedItemsAtom);
  const { id: orderId } = useParams();
  const [step, setStep] = useState(1);
  const [, setOrderId] = useAtom(selectedOrderIdAtom);
  const [cancelValue] = useAtom(loadableCancelRasonsAtom);
  const [cancelResult, setCancellationResult] = useAtom(cancelResultAtom);


  console.log({cancelValue});
  console.log({cancelResult});
  

  const formMethods = useForm<yup.InferType<typeof schema>>({
    resolver: yupResolver(schema),
    defaultValues: {
      resolution: "Refund",
    },
  });
  setOrderId(orderId);
  const [value] = useAtom(loadableSelectedOrderAtom);
  console.log({value});
  if (value.state === "loading") {
    return <Spinner />;
  }
  if (value.state === "hasError") {
    return <div>Error: {(value.error as any).message}</div>;
  }
  const order = value.data;
  if (!order) {
    return <div>Order not found</div>;
  }

  // const toggleItemSelection = (id: string, selected: boolean) => {
  //   if (selected && value.state === "hasData") {
  //     setSelectedItems([
  //       ...selectedItems,
  //       order.items.find((item:any) => item.id === id),
  //     ]);
  //   } else {
  //     setSelectedItems(selectedItems.filter((item) => item.id !== id));
  //   }
  // };

  console.log("Order Data :", order);
  

  // const aa = order.lineItems.edges.find((item:any) => item.variant.id === orderId);

  // console.log({aa});
  


  const toggleItemSelection = (id: string, selected: boolean) => {
    if (selected && value.state === "hasData") {
      console.log('Hello');
      
      setSelectedItems([
        ...selectedItems,
        order.lineItems.edges.find((item:any) => item.node.variant.id.split("/").pop() === id),
      ]);
    } else {
      setSelectedItems(selectedItems.filter((item) => item.node.variant.id.split("/").id !== id));
    }
  };

  console.log({selectedItems});
  

  const submitOrderItemsCancel = async (
    formData: yup.InferType<typeof schema>,
    itemsToCancel: any[]
  ) => {
    // console.log({itemsToCancel});
    // Old Code Date: 31-08-2023
    // const parsedItems = itemsToCancel.map((item) => {
    //   return {
    //     oid: orderId,
    //     id: item.id,
    //     quantity: item.quantity,
    //   };
    // });

    const parsedItems = itemsToCancel.map((item) => {
      return {
        oid: orderId,
        id: item.node.variant.id.split("/").pop(),
        quantity: item.node.currentQuantity,
      };
    });

    console.log("Form Reason :", formData.reason);
    console.log("Form REsolution :", formData.resolution);
    console.log("Form Comments :", formData.comments);
    console.log({parsedItems});
    

    const cancellationResponse = (await API.graphql(
      graphqlOperation(orderCancelMutation, {
        input: {
          reason: formData.reason,
          resolution: formData.resolution,
          comments: formData.comments,
          items: parsedItems,
          // cid: (window as any).__st?.cid || 6879199658294,
          cid: "85518642ee99261bd33b7cd67194123e",
          // store: "innoflex-shopping-test.myshopify.com",
          // store: "4wd-24-7-store-dev.myshopify.com",
        },
      })
    )) as any;

    console.log({cancellationResponse});
    
    

    if (cancellationResponse.data.orderItemsCancel) {
      setCancellationResult({
        success: true,
        reason: formData.reason,
        comments: formData.comments || "",
        canceledItems: cancellationResponse.data.orderItemsCancel.flatMap(
          (order: any) =>
            order.items.map((item: any) => ({
              ...item,
              id: `${order.oid}/${item.id}`,
            }))
        ),
      });
    } else {
      console.log("error occured");
    }
  };

  if (cancelValue.state === "loading") {
    return <Spinner />;
  }

  if (cancelValue.state === "hasError") {
    return <div>error occured</div>;
  }

  const currency = cancelResult?.canceledItems[0].currency || "USD";
  const totalAmount = cancelResult?.canceledItems.reduce(
    (acc, item) => acc + parseFloat(item.price) * parseInt(item.quantity),
    0
  );

  return (
    <div className="gpc-return__return-cancel">
      {[1, 2].includes(step) && (
        <>
          <h1 className="page-title">Return or cancel items</h1>
          <div className="return-cancel__content">
            <div className="return-cancel__wizard">
              {step === 1 && (
                <Box>
                  <div>
                    <Label>I want to:</Label>
                    <div className="btn-group">
                      {/* <Button
                        active={intention === "return"}
                        onClick={() => setIntention("return")}
                      >
                        Return an item
                      </Button> */}
                      <Button
                        active={intention === "cancel"}
                        onClick={() => setIntention("cancel")}
                      >
                        Cancel an item
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label>Choose item(s) to return:</Label>
                    {/* Old code */}
                    {/* <ItemList
                      items={order?.items.filter((item:any) => !!item.quantity)}
                      selectedItems={selectedItems.map((item:any) => item.id)}
                      onSelectionChange={toggleItemSelection}
                    /> */}

                    {/* New Code  */}
                    <ItemList
                      items={order?.lineItems?.edges}
                      selectedItems={selectedItems.map((item:any) => item.node.variant.id)}
                      onSelectionChange={toggleItemSelection}
                    />
                  </div>
                </Box>
              )}
              {step === 2 && (
                <Box>
                  <Controller
                    name="reason"
                    control={formMethods.control}
                    render={({ field: { onChange, value } }) => (
                      <div>
                        <Label>Why are you cancelling these items?</Label>
                        <Select
                          items={
                            cancelValue.state === "hasData"
                              ? cancelValue.data
                              : []
                          }
                          onChange={onChange}
                          selectedItem={value}
                        />
                      </div>
                    )}
                  />
                  <Controller
                    name="resolution"
                    control={formMethods.control}
                    render={({ field: { onChange, value } }) => (
                      <div>
                        <Label>Preferred resolution</Label>
                        <TextField
                          onChange={onChange}
                          value={value}
                          disabled
                          helpText="Once approved, you will receive a full refund within 5 business days to the payment method used for the order."
                        />
                      </div>
                    )}
                  />
                  <Controller
                    name="comments"
                    control={formMethods.control}
                    render={({ field: { onChange, value } }) => (
                      <div>
                        <Label>Comments</Label>
                        <TextArea onChange={onChange} value={value} />
                      </div>
                    )}
                  />
                </Box>
              )}
            </div>
            <div className="return-cancel__selected-items">
              <OrderSelect
                items={selectedItems}
                buttonLabel={step === 2 ? "Submit" : "Continue"}
                onButtonClick={() => {
                  if (selectedItems.length > 0 && step === 2) {
                    setStep(3);

                    formMethods.handleSubmit((data) =>
                      submitOrderItemsCancel(data, selectedItems)
                    )();
                  } else if (selectedItems.length > 0 && step === 1) {
                    setStep(2);
                  } else {
                    setStep(1);
                  }
                }}
              />
            </div>
          </div>
        </>
      )}
      {step === 3 && (
        <div>
          <h1 className="page-title">Cancellation Results</h1>
          <Box>
            <ResultHeader>Items cancelled</ResultHeader>
            <Table>
              <tbody>
                <tr>
                  <th>Request status</th>
                  <td>Completed</td>
                </tr>
                <tr>
                  <th>Reason for cancellation</th>
                  <td>{cancelResult?.reason || "No reason specified"}</td>
                </tr>
                <tr>
                  <th>Resolution</th>
                  <td>Refund</td>
                </tr>
                <tr>
                  <th>Additional comments</th>
                  <td>
                    {cancelResult?.comments ||
                      "No additional comments provided"}
                  </td>
                </tr>
              </tbody>
            </Table>

            <Table>
              <tbody className="desktop-table">
                <tr>
                  <th>Product name</th>
                  <th>Status</th>
                  <th>Quantity</th>
                  <th>Amount</th>
                </tr>
                {cancelResult?.canceledItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>Cancelled</td>
                    <td>{item.quantity}</td>
                    <td>
                      {item.currency}{" "}
                      {parseFloat(item.price) * parseInt(item.quantity)}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td></td>
                  <td></td>
                  <th>Product refund</th>
                  <td>
                    {currency} {totalAmount}
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <th>Delivery refund</th>
                  <td>0.00</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <th>Total refund</th>
                  <td>
                    {currency} {totalAmount}
                  </td>
                </tr>
              </tbody>
              <tbody className="mobile-table">
                {cancelResult?.canceledItems.map((item) => (
                  <tr key={item.id}>
                    <th>Product name</th>
                    <td>{item.title}</td>
                    <th>Status</th>
                    <td>Cancelled</td>
                    <th>Quantity</th>
                    <td>{item.quantity}</td>
                    <th>Amount</th>

                    <td>
                      {item.currency}{" "}
                      {parseFloat(item.price) * parseInt(item.quantity)}
                    </td>
                  </tr>
                ))}
                <tr>
                  <th>Product refund</th>
                  <td>
                    {currency} {totalAmount}
                  </td>
                </tr>
                <tr>
                  <th>Delivery refund</th>
                  <td>0.00</td>
                </tr>
                <tr>
                  <th>Total refund</th>
                  <td>
                    {currency} {totalAmount}
                  </td>
                </tr>
              </tbody>
            </Table>

            {/* <Button active onClick={() => setStep(1)}>
          Back to orders
        </Button> */}
          </Box>
        </div>
      )}
    </div>
  );
};

export default ReturnCancel;
