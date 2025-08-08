import { AppSyncResolverHandler } from "aws-lambda";
import * as _ from "lodash";
import fetch from "node-fetch";
import { getTracking } from "../lib/aftershipUtils";

import { getShopifyAccessToken } from "../lib/awsUtils";
import { translateOrder } from "../lib/shopifyUtils";

export type IGetUserByIdArgs = {
  id: string;
  store: string;
};

export const handler: AppSyncResolverHandler<IGetUserByIdArgs, any> = async (
  event
) => {
  console.log("GraphQL Event:", event);

  const accessToken = await getShopifyAccessToken();
  const { id, store } = event.arguments;

  const url = `https://${store}/admin/api/2023-01/customers/${id}/orders.json?status=any`;

  const headers = {
    "X-Shopify-Access-Token": accessToken,
  };

  let shopifyOrders = [] as any[];

  try {
    const response = await fetch(url, { headers });

    const data = (await response.json()) as any;

    console.log("data", JSON.stringify(data));

    shopifyOrders = data.orders;

    console.log("orders", JSON.stringify(shopifyOrders));
  } catch (error) {
    console.error("Error while fetching customer", error);
  }

  const orderTrackingNumbers = _.flatMap(shopifyOrders, (order: any) => {
    return _.map(order.fulfillments || [], (fulfillment: any) => {
      return fulfillment.tracking_number;
    });
  });

  console.log("orderTrackingNumbers", JSON.stringify(orderTrackingNumbers));

  const eventsByTrackingNumber = await getTracking(orderTrackingNumbers);

  const decoratedOrders = _.map(
    shopifyOrders,
    translateOrder(eventsByTrackingNumber)
  );

  return {
    id: id,
    orders: decoratedOrders,
  };
};
