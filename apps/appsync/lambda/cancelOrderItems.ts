import { AppSyncResolverHandler } from 'aws-lambda';
import * as _ from 'lodash';
import fetch from 'node-fetch';

type ILineItemsInput = {
  id: string;
  oid: string;
};

type ICancelOrderItemsInput = {
  customerAccessToken: string;
  items: ILineItemsInput[];
  reason: string;
  resolution?: string;
  comments?: string;
};

type ICancelOrderItemsArgs = {
  input: ICancelOrderItemsInput;
};

export const handler: AppSyncResolverHandler<
  ICancelOrderItemsArgs,
  any
> = async (event) => {
  console.log("GraphQL Event:", event);
  const store = process.env.STORE_URL||"";  
  const accessToken = process.env.ADMIN_ACCESS_TOKEN||"";
  const {
    input: { customerAccessToken, items, reason, resolution = "", comments = "" },
  } = event.arguments;

  console.log(`#FIXME: customerAccessToken: ${customerAccessToken} - need to change API to use `);
  
  const headers = { "X-Shopify-Access-Token": accessToken };

  const orderIds = _.uniq(items.map((item) => item.oid));
  console.log("received order ids", orderIds);
  const ordersUrl = `https://${store}/admin/api/2023-01/orders.json?ids=${orderIds.join(",")}`;

  const ordersResponse = await fetch(ordersUrl, { headers });
  const ordersData = (await ordersResponse.json()) as any;

  const orders = ordersData.orders;

  console.log("Fetched orders", orders);

  if (orders.length !== orderIds.length) {
    throw new Error("Some orders are not found");
  }

  const hasOrderOfOtherCustomer = orders.some(
    (order: any) => _.toString(order.customer.id) !== cid
  );

  if (hasOrderOfOtherCustomer) {
    throw new Error("Some orders are not belong to the customer");
  }

  const lineItemsByOrder = _.groupBy(items, "oid");
  const refundNote = `Refund by GPC: ${reason} ${resolution} ${comments}`;
  // Calculate refund of each order by parallel
  const refundTransactions = await Promise.all(
    orders.map(async (order: any) => {
      const lineItems = lineItemsByOrder[order.id];
      const refundLineItems = lineItems.map((item: any) => ({
        line_item_id: item.id,
        quantity: item.quantity,
        restock_type: "cancel",
      }));

      const refundUrl = `https://${store}/admin/api/2023-01/orders/${order.id}/refunds/calculate.json`;
      const refundResponse = await fetch(refundUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          refund: {
            note: refundNote,
            refund_line_items: refundLineItems,
            shipping: {
              full_refund: true,
            },
          },
        }),
      });

      const refundData = (await refundResponse.json()) as any;

      console.log("refund-data", order.id, JSON.stringify(refundData));

      if (refundData.errors) {
        throw new Error(JSON.stringify(refundData.errors));
      }

      return {
        oid: order.id,
        transactions: refundData.refund.transactions,
        refundLineItems: refundData.refund.refund_line_items,
      };
    })
  );

  console.log("Calculated refunds", JSON.stringify(refundTransactions));

  // Create refunds for each order by parallel
  const refundResults = await Promise.all(
    refundTransactions.map(async (refundTransaction) => {
      const { oid, transactions, refundLineItems } = refundTransaction;

      const refundUrl = `https://${store}/admin/api/2023-01/orders/${oid}/refunds.json`;
      const refundResponse = await fetch(refundUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          refund: {
            note: refundNote,
            refund_line_items: refundLineItems.map((item: any) => ({
              line_item_id: item.line_item_id,
              quantity: item.quantity,
              restock_type: "cancel",
              location_id: item.location_id,
            })),
            shipping: {
              full_refund: true,
            },
            notify: false, // @TODO: switch on
            transactions: transactions.map((transaction: any) => ({
              ...transaction,
              kind: "refund",
            })),
          },
        }),
      });

      const refundData = (await refundResponse.json()) as any;
      console.log("refund", oid, JSON.stringify(refundData));
      return {
        oid,
        refund: refundData.refund,
      };
    })
  );

  console.log("Refund result", JSON.stringify(refundResults));

  return _.map(refundResults, (order: any) => {
    return {
      id: order.oid,
      items: order.refund.refund_line_items.map(
        ({ line_item: item, quantity: refundedQuantity }: any) => ({
          id: item.id,
          title: item.title,
          quantity: refundedQuantity,
          price: item.price_set.presentment_money.amount,
          currency: item.price_set.presentment_money.currency_code,
        })
      ),
    };
  });
};
