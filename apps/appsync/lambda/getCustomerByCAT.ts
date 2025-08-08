import { AppSyncResolverHandler } from 'aws-lambda';

import {
  sendAdminRequest,
  sendGraphQLRequest,
} from '../lib/storeFrontClient';

export type IGetOrdersArgs = {
  customerAccessToken: string;
};

export type Order = {
  id: string;
  name: string;
  orderNumber: number;
  meta?: string;
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
};

export type OrderEdge = {
  node: Order;
};

export type OrderConnection = {
  edges: OrderEdge[];
};

export type Customer = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  orders: OrderConnection;
};

export type ShopifyResponse = {
  customer: Customer;
};

export const handler: AppSyncResolverHandler<IGetOrdersArgs, Customer> = async (
  event
) => {
  console.log("request event:", event);
  const { customerAccessToken } = event.arguments;
  const { selectionSetGraphQL, selectionSetList } = event.info;

  const graphQlToForward = selectionSetGraphQL.replace("meta", "name");

  console.log("selectionSetGraphQL: ", selectionSetGraphQL);

  const getCustomerGraphQl = `
  query getCustomer($customerAccessToken: String!) {
    customer(customerAccessToken: $customerAccessToken) ${graphQlToForward}
  }
`;

  console.log("getCustomerGraphQl: ", getCustomerGraphQl);

  const response = await sendGraphQLRequest<ShopifyResponse>(
    getCustomerGraphQl,
    { customerAccessToken }
  );
  console.log("received response", JSON.stringify(response));

  if (response.customer === undefined) {
    console.error(`No customer found:\n${JSON.stringify(response)}`);
    return response;
  }

  const { customer } = response;
  if (customer.orders === undefined) {
    return customer;
  }

  const orderNames = customer.orders.edges.map((edge) => edge.node.name);

  const orderFilterQuery = orderNames
    .map((name) => `(name:${name})`)
    .join(" OR ");

  const metaQuery = `
    query searchOrder {
      orders(first: ${orderNames.length}, query: "${orderFilterQuery}") {
        edges {
          node {
            name
            metafield(namespace: "app--41475866625--uc-order-tracking", key: "uc-order-events") {
              value
            }
          }
        }
      }
    }
  `;

  const metaResponse = (await sendAdminRequest(metaQuery, {})) as any;
  console.log("metaResponse: ", JSON.stringify(metaResponse));

  const orderWithMeta = customer.orders.edges.map((edge:any) => {
    const matchingOrder = metaResponse.orders.edges.find(
      (order: any) => order.node.name === edge.node.name
    );

    if (matchingOrder.node.metafield?.value) {
      const fullOrder = {
        ...edge.node,
        meta: JSON.parse(matchingOrder.node.metafield.value),
      };
      return fullOrder;
    }

    return edge.node;
  });

  return {
    ...customer,
    orders: {
      ...customer.orders,
      edges: orderWithMeta.map((order) => ({
        node: order,
      })),
    },
  };
};
