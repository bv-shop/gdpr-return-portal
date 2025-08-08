import React from "react";
import { useAtom } from "jotai";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  loadableCancelRasonsAtom,
  selectedItemsAtom,
  stepAtom,
  cancelResultAtom,
} from "../atoms";
import Box from "./Box";
import Spinner from "./Spinner";
import Header from "./Header";
import Label from "./Label";
import OrderSelect from "./OrderSelect";
import Select from "./Select";
import TextArea from "./TextArea";
import TextField from "./TextField";
import { API, graphqlOperation } from "@aws-amplify/api";
import { orderCancelMutation } from "../graphql/mutations";

const schema = yup
  .object({
    reason: yup.string().required(),
    resolution: yup.string().required(),
    comments: yup.string(),
  })
  .required();

export const SecondStep = () => {
  const [selectedItems] = useAtom(selectedItemsAtom);
  const [, setStep] = useAtom(stepAtom);
  const [cancelValue] = useAtom(loadableCancelRasonsAtom);
  const [, setCancellationResult] = useAtom(cancelResultAtom);

  const formMethods = useForm<yup.InferType<typeof schema>>({
    resolver: yupResolver(schema),
  });

  const submitOrderItemsCancel = async (
    formData: yup.InferType<typeof schema>,
    itemsToCancel: any[]
  ) => {
    console.log(formData, itemsToCancel);

    const parsedItems = itemsToCancel.map((item) => {
      const [oid, id] = item.id.split("/");

      return {
        oid,
        id,
        quantity: item.quantity,
      };
    });

    const cancellationResponse = (await API.graphql(
      graphqlOperation(orderCancelMutation, {
        input: {
          reason: formData.reason,
          resolution: formData.resolution,
          comments: formData.comments,
          items: parsedItems,
          cid: (window as any).__st?.cid || 6879199658294,
          store: "innoflex-shopping-test.myshopify.com",
        },
      })
    )) as any;

    console.log(cancellationResponse);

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

      setStep(3);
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

  return (
    <div className="details-form">
      <Header>Return or cancel items</Header>
      <div className="details-form__content">
        <Box>
          <Controller
            name="reason"
            control={formMethods.control}
            render={({ field: { onChange, value } }) => (
              <div>
                <Label>Why are you cancelling these items?</Label>
                <Select
                  items={cancelValue.data}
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
        <OrderSelect
          items={selectedItems.map((item) => item.id)}
          buttonLabel="Submit"
          buttonDisabled={formMethods.formState.isSubmitting}
          onButtonClick={() => {
            if (selectedItems.length > 0) {
              formMethods.handleSubmit((data) =>
                submitOrderItemsCancel(data, selectedItems)
              )();
            }
          }}
        />
      </div>
    </div>
  );
};

export default SecondStep;
