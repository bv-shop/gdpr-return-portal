import fetch from "node-fetch";
import * as _ from "lodash";
import { AppSyncResolverHandler } from "aws-lambda";
import {
  JungleEvent,
  JungleInfo,
  JungleMetaField,
  Order,
  ShopifyFulfillmentOrder,
  ShopifyMetaField,
  ShopifyOrder,
} from "gpc-shared-types";
import { getShopifyAccessToken } from "../lib/awsUtils";
import { translateOrder } from "../lib/shopifyUtils";
import { getTracking } from "../lib/aftershipUtils";

export type IGetOrderArgs = {
  id: string;
  store: string;
  cid: string;
};

export const handler: AppSyncResolverHandler<
  IGetOrderArgs,
  Order | null
> = async (event) => {
  const { id, store, cid } = event.arguments;

  const accessToken = await getShopifyAccessToken();

  const url = `https://${store}/admin/api/2023-01/orders/${id}.json`;
  const headers = {
    "X-Shopify-Access-Token": accessToken,
  };

  let shopifyOrder: ShopifyOrder | null = null;
  try {
    const response = await fetch(url, { headers });

    const data = (await response.json()) as { order: ShopifyOrder };

    console.log("data", JSON.stringify(data));

    if (data.order.customer.id.toString() !== cid) {
      throw new Error("Order does not exist");
    }

    shopifyOrder = data.order;
  } catch (error) {
    console.error("Error while fetching order from shopify", error);
    throw error;
  }

  if (!shopifyOrder) {
    return null;
  }
  let orderFulfillmentOrders: ShopifyFulfillmentOrder[] = [];
  // let orderFulfillmentOrders: ShopifyFulfillmentOrder[] = [
  //   {
  //     assigned_location_id: 3183479,
  //     destination: {
  //       id: 54433189,
  //       address1: "123 Amoebobacterieae St",
  //       address2: "Unit 806",
  //       city: "Ottawa",
  //       company: "",
  //       country: "Canada",
  //       email: "bob@example.com",
  //       first_name: "Bob",
  //       last_name: "Bobsen",
  //       phone: "(555)555-5555",
  //       province: "Ontario",
  //       zip: "K2P0V6",
  //     },
  //     fulfill_at: "2021-01-01",
  //     fulfill_by: "2021-01-01",
  //     fulfillment_holds: [
  //       {
  //         reason: "incorrect_address",
  //         reason_notes: "the apartment number is missing.",
  //       },
  //     ],
  //     id: 255858046,
  //     line_items: [
  //       {
  //         id: 466157049,
  //         shop_id: 3998762,
  //         fulfillment_order_id: 1568020,
  //         line_item_id: 13879455711542,
  //         inventory_item_id: 6588097,
  //         quantity: 1,
  //         fulfillable_quantity: 1,
  //         variant_id: 2385087,
  //       },
  //     ],
  //     order_id: 3183479,
  //     status: "open",
  //   },
  // ];
  try {
    const response = await fetch(
      `https://${store}/admin/api/2023-01/orders/${id}/fulfillment_orders.json`,
      { headers }
    );

    const data = (await response.json()) as {
      fulfillment_orders: ShopifyFulfillmentOrder[];
    };

    console.log("data", JSON.stringify(data));

    orderFulfillmentOrders = data.fulfillment_orders;
  } catch (error) {
    console.error(
      "Error while fetching fulfillment orders from shopify",
      error
    );
    throw error;
  }
  let orderMetafields: ShopifyMetaField[] = [];
  // let orderMetafields: ShopifyMetaField[] = [
  //   {
  //     id: "123",
  //     key: "jungle",
  //     value: JSON.stringify({
  //       events: [
  //         {
  //           orderId: id,
  //           objectId: `gid://shopify/Order/${id}`,
  //           type: "order",
  //           timestamp: "2021-09-01T00:00:00Z",
  //           description: "Order Received",
  //         },
  //         {
  //           orderId: id,
  //           objectId: `gid://shopify/Order/${id}`,
  //           type: "order",
  //           timestamp: "2021-09-01T00:00:00Z",
  //           description: "Preparing Order",
  //           location: "Sparesbox Warehouse",
  //         },
  //         {
  //           orderId: id,
  //           objectId: `gid://shopify/FulfillmentOrderLineItem/466157049`,
  //           type: "fulfillment_order_line_item",
  //           timestamp: "2021-09-01T00:00:00Z",
  //           description: "Item being Picked",
  //           location: "Sparesbox Warehouse",
  //         },
  //         {
  //           orderId: id,
  //           objectId: `gid://shopify/FulfillmentOrderLineItem/466157049`,
  //           type: "fulfillment_order_line_item",
  //           timestamp: "2021-09-01T00:00:00Z",
  //           description: "Item being packed",
  //           location: "Sparesbox Warehouse",
  //         },
  //         {
  //           orderId: id,
  //           objectId: `gid://shopify/FulfillmentOrder/255858046`,
  //           type: "fulfillment_order",
  //           timestamp: "2021-09-01T00:00:00Z",
  //           description: "Package shipped",
  //           location: "Sparesbox Warehouse",
  //         },
  //       ],
  //       info: [
  //         {
  //           objectType: "fulfillment_order_line_item",
  //           objectId: `gid://shopify/FulfillmentOrderLineItem/466157049`,
  //           type: "ETA",
  //           value: "29/04/2023",
  //         },
  //       ],
  //     } as JungleMetaField),
  //     namespace: "jungle",
  //     owner_id: "123",
  //     owner_resource: "order",
  //     type: "json",
  //     created_at: "2021-09-01T00:00:00Z",
  //   },
  // ];
  // try {
  //   const response = await fetch(
  //     `https://${store}/admin/api/2023-01/orders/${id}/metafields.json`,
  //     { headers }
  //   );

  //   const data = (await response.json()) as {
  //     metafields: ShopifyMetaField[];
  //   };

  //   console.log("data", JSON.stringify(data));

  //   orderMetafields = data.metafields;
  // } catch (error) {
  //   console.error("Error while fetching order metafields from shopify", error);
  //   throw error;
  // }

  const jungleMetaFieldKey = "jungle";
  const jungleMetaField = orderMetafields.find(
    (metafield) => metafield.key === jungleMetaFieldKey
  );

  if (!jungleMetaField) {
    throw new Error("Jungle metafield not found");
  }

  const jungleMetaFieldValue = JSON.parse(
    jungleMetaField.value
  ) as JungleMetaField;

  const flatOrderFulFillmentLineItems = _.flatMap(
    orderFulfillmentOrders,
    (fulfillmentOrder) => {
      return fulfillmentOrder.line_items.map((lineItem) => ({
        ...lineItem,
        fulfillment_order_id: fulfillmentOrder.id,
      }));
    }
  );

  const eventByLineItemId = jungleMetaFieldValue.events.reduce((acc, curr) => {
    const splitedId = curr.objectId.split("/");
    const objectId = splitedId.pop();
    const objectType = splitedId.pop();

    if (objectType === "FulfillmentOrderLineItem") {
      const fulfillmentOrderLineItem = flatOrderFulFillmentLineItems.find(
        (item) => {
          return item.id === Number(objectId);
        }
      );

      if (!fulfillmentOrderLineItem) {
        return acc;
      }

      const lineItemId = fulfillmentOrderLineItem.line_item_id;

      if (!acc[lineItemId]) {
        acc[lineItemId] = [];
      }

      return {
        ...acc,
        [lineItemId]: [...acc[lineItemId], curr],
      };
    }

    if (objectType === "FulfillmentOrder") {
      const fulfillmentOrderLineItems = flatOrderFulFillmentLineItems.filter(
        (order) => {
          return order.fulfillment_order_id === Number(objectId);
        }
      );

      if (!fulfillmentOrderLineItems) {
        return acc;
      }

      const lineItemIds = fulfillmentOrderLineItems.map(
        (lineItem) => lineItem.line_item_id
      );

      lineItemIds.forEach((lineItemId) => {
        if (!acc[lineItemId]) {
          acc[lineItemId] = [];
        }

        acc[lineItemId] = [...acc[lineItemId], curr];
      });

      return acc;
    }

    if (objectType === "Order") {
      const lineItemIds = (shopifyOrder?.line_items || []).map(
        (lineItem) => lineItem.id
      );

      lineItemIds.forEach((lineItemId) => {
        if (!acc[lineItemId]) {
          acc[lineItemId] = [];
        }

        acc[lineItemId] = [...acc[lineItemId], curr];
      });

      return acc;
    }

    return acc;
  }, {} as { [key: string]: JungleEvent[] });

  const infoByLineItemId = jungleMetaFieldValue.info.reduce((acc, curr) => {
    const splitedId = curr.objectId.split("/");
    const objectId = splitedId.pop();
    const objectType = splitedId.pop();

    if (objectType === "FulfillmentOrderLineItem") {
      const fulfillmentOrderLineItem = flatOrderFulFillmentLineItems.find(
        (item) => {
          return item.id === Number(objectId);
        }
      );

      if (!fulfillmentOrderLineItem) {
        return acc;
      }

      const lineItemId = fulfillmentOrderLineItem.line_item_id;

      if (!acc[lineItemId]) {
        acc[lineItemId] = [];
      }

      return {
        ...acc,
        [lineItemId]: [...acc[lineItemId], curr],
      };
    }

    if (objectType === "FulfillmentOrder") {
      const fulfillmentOrderLineItems = flatOrderFulFillmentLineItems.filter(
        (order) => {
          return order.fulfillment_order_id === Number(objectId);
        }
      );

      if (!fulfillmentOrderLineItems) {
        return acc;
      }

      const lineItemIds = fulfillmentOrderLineItems.map(
        (lineItem) => lineItem.line_item_id
      );

      lineItemIds.forEach((lineItemId) => {
        if (!acc[lineItemId]) {
          acc[lineItemId] = [];
        }

        acc[lineItemId] = [...acc[lineItemId], curr];
      });

      return acc;
    }

    if (objectType === "Order") {
      const lineItemIds = (shopifyOrder?.line_items || []).map(
        (lineItem) => lineItem.id
      );

      lineItemIds.forEach((lineItemId) => {
        if (!acc[lineItemId]) {
          acc[lineItemId] = [];
        }

        acc[lineItemId] = [...acc[lineItemId], curr];
      });

      return acc;
    }

    return acc;
  }, {} as { [key: string]: JungleInfo[] });

  const orderTrackingNumbers = (shopifyOrder.fulfillments || []).map(
    (fulfillment) => fulfillment.tracking_number
  );

  const eventsByTrackingNumber = await getTracking(orderTrackingNumbers);

  const translatedOrder = translateOrder(eventsByTrackingNumber)({
    eventsById: eventByLineItemId,
    infoById: infoByLineItemId,
  })(shopifyOrder);

  return translatedOrder;
};
