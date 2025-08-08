import fetch from "node-fetch";
import * as _ from "lodash";
import { AppSyncResolverHandler } from "aws-lambda";
import { Order, ShopifyOrder } from "gpc-shared-types";
import { getShopifyAccessToken } from "../lib/awsUtils";
import { translateOrder } from "../lib/shopifyUtils";
import { getTracking } from "../lib/aftershipUtils";

export type IGetOrdersArgs = {
  cid: string;
  store: string;
};
export const handler: AppSyncResolverHandler<IGetOrdersArgs, Order[]> = async (
  event
) => {
  const { cid, store } = event.arguments;

  const accessToken = await getShopifyAccessToken();

  const requiredFields = [
    "id",
    "customer",
    "total_price_set",
    "subtotal_price_set",
    "created_at",
    "name",
    "shipping_address",
    "total_tax_set",
    "total_discounts_set",
    "total_shipping_price_set",
    "payment_details",
    "refunds",
    "fulfillments",
    "line_items",
  ];

  const url = `https://${store}/admin/api/2023-01/customers/${cid}/orders.json?status=any&fields=${requiredFields.join(
    ","
  )}`;
  const headers = {
    "X-Shopify-Access-Token": accessToken,
  };

  let shopifyOrders: ShopifyOrder[] = [];

  try {
    const response = await fetch(url, { headers });

    const data = (await response.json()) as { orders: ShopifyOrder[] };

    console.log("data", JSON.stringify(data));

    shopifyOrders = data.orders;
  } catch (error) {
    console.log("Error while fetching", error);
  }

  const orderTrackingNumbers = _.flatMap(shopifyOrders, (order: any) => {
    return _.map(order.fulfillments || [], (fulfillment: any) => {
      return fulfillment.tracking_number;
    });
  });

  const eventsByTrackingNumber = await getTracking(orderTrackingNumbers);

  return _.map(
    shopifyOrders,
    translateOrder(eventsByTrackingNumber)({ eventsById: {}, infoById: {} })
  );
};
