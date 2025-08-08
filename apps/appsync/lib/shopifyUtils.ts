import {
  ShopifyOrder,
  Order,
  AftershipTracking,
  ShopifyFulfillmentOrder,
  JungleEvent,
  JungleInfo,
} from "gpc-shared-types";
import * as _ from "lodash";
import * as crypto from "node:crypto";

export const verifyShopifyRequestSignature = async (
  queryString: { [key: string]: string | undefined },
  shopifyClientSecret: string
) => {
  const queryStringKeysWithoutHmac = Object.keys(queryString).filter(
    (qs) => qs !== "hmac"
  );
  const sortedQueryStringKeys = queryStringKeysWithoutHmac.sort();

  const sortedQueryString = sortedQueryStringKeys
    .map((key) => {
      return `${key}=${queryString[key]}`;
    })
    .join("&");

  const hmac = queryString["hmac"];

  if (!hmac) {
    throw new Error("Missing hmac");
  }

  const hmacDigest = crypto
    .createHmac("sha256", shopifyClientSecret)
    .update(sortedQueryString)
    .digest("hex");

  if (hmacDigest !== hmac) {
    throw new Error("Request signature is invalid");
  }

  return true;
};

export const translateOrder =
  (eventsByTrackingNumber?: { [trackingNumber: string]: AftershipTracking }) =>
  ({
    eventsById,
    infoById,
  }: {
    eventsById: { [key: string]: JungleEvent[] };
    infoById: { [key: string]: JungleInfo[] };
  }) =>
  (order: ShopifyOrder): Order => {
    const orderRefunedItems = _.flatMap(order.refunds, (refund) => {
      return refund.refund_line_items;
    });

    const orderRefunedByLineItemId = _.keyBy(orderRefunedItems, "line_item_id");

    console.log(orderRefunedByLineItemId);

    return {
      id: order.id,
      name: order.name,
      createdAt: order.created_at,
      total: {
        amount: order.total_price_set.presentment_money.amount,
        currency: order.total_price_set.presentment_money.currency_code,
      },
      subTotal: {
        amount: order.subtotal_price_set.presentment_money.amount,
        currency: order.subtotal_price_set.presentment_money.currency_code,
      },
      shippingTotal: {
        amount: order.total_shipping_price_set.presentment_money.amount,
        currency:
          order.total_shipping_price_set.presentment_money.currency_code,
      },
      totalTax: {
        amount: order.total_tax_set.presentment_money.amount,
        currency: order.total_tax_set.presentment_money.currency_code,
      },
      totalDiscounts: {
        amount: order.total_discounts_set.presentment_money.amount,
        currency: order.total_discounts_set.presentment_money.currency_code,
      },
      shippingAddress: {
        firstName: order.shipping_address.first_name,
        lastName: order.shipping_address.last_name,
        address1: order.shipping_address.address1,
        address2: order.shipping_address.address2,
        city: order.shipping_address.city,
        province: order.shipping_address.province,
        country: order.shipping_address.country,
        zip: order.shipping_address.zip,
      },
      paymentDetails: {
        creditCardCompany: order.payment_details.credit_card_company,
        creditCardNumber: order.payment_details.credit_card_number,
      },
      fulfillments: (order.fulfillments || []).map((fulfillment) => ({
        id: fulfillment.id,
        trackingNumber: fulfillment.tracking_number,
        trackingUrl:
          eventsByTrackingNumber?.[fulfillment.tracking_number]
            ?.courier_tracking_link,
        courierName: fulfillment.tracking_company,
        shipmentStatus: fulfillment.shipment_status,
        trackingEvents: _.reverse(
          (
            eventsByTrackingNumber?.[fulfillment.tracking_number]
              ?.checkpoints || []
          ).map((checkpoint) => ({
            createdAt: checkpoint.checkpoint_time,
            location: checkpoint.location,
            message: checkpoint.message,
          }))
        ),
        items: fulfillment.line_items.map((item) => ({
          id: item.id,
          title: item.title,
          quantity: parseInt(item.quantity),
          preshippingEvents: (eventsById[item.id] || []).map((event) => ({
            createdAt: event.timestamp,
            message: event.description,
            location: event.location || "",
          })),
          infoMessages: (infoById[item.id] || []).map((info) => info.value),
          price: item.price_set.presentment_money.amount,
          currency: item.price_set.presentment_money.currency_code,
        })),
      })),
      items: order.line_items.map((item) => ({
        id: item.id,
        title: item.title,
        quantity:
          parseInt(item.quantity) -
          (parseInt(orderRefunedByLineItemId[item.id]?.quantity) || 0),
        price: item.price_set.presentment_money.amount,
        currency: item.price_set.presentment_money.currency_code,
      })),
    };
  };
