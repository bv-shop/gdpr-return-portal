import { Order } from "gpc-shared-types";
import { atom } from "jotai";
import { atomWithDefault, loadable } from "jotai/utils";

import { API, GraphQLResult } from "@aws-amplify/api";

import { customerAccessTokenAtom } from "./authAtoms";
import { getCustomersOrder, getCustomerOrderDetails, GetCustomerDetails } from "./graphql/queries";
import {
  getCustomer,
  getOrder,
  getOrders,
  getOrders2,
} from "./graphql/queries";

function getIdFromUrl() {
  const urlParts = window.location.pathname.split("/");
  const id = urlParts[urlParts.length - 1];
  return id;
}

export const intentionAtom = atom<"return" | "cancel" | undefined>(undefined);

export const itemsAtom = atom<Promise<any[]>>(async (get) => {
  const intention = get(intentionAtom);
  const userAccessToken = get(customerAccessTokenAtom);

  if (userAccessToken) {
    const response = (await API.graphql({
      query: getCustomer,
      variables: {
        id: userAccessToken,
        store: "4wd-24-7-store-dev.myshopify.com",
      },
    })) as any;

    const fetchedItems = response.data.customer.orders.flatMap((order: any) => {
      return order.items.map((item: any) => ({
        ...item,
        id: order.id + "/" + item.id,
      }));
    }) as any[];

    console.log("fetchedItem", fetchedItems);

    return fetchedItems;
  }
  return [];
});
export const loadableItemsAtom = loadable(itemsAtom);

export const selectedItemsAtom = atom<any[]>([]);

export const stepAtom = atom<number>(1);

export const cancelReasonsAtom = atom<Promise<string[]>>(async () => {
  const response = await fetch(
    "https://api.storyblok.com/v2/cdn/stories/content/returns/reasons?cv=1677642111&token=EbYzLwVFIpONrWQWQtpXigtt&version=published"
  );

  const data = await response.json();
    
  return data.story.content.list.map((item: any) => item.DisplayName);
});
export const loadableCancelRasonsAtom = loadable(cancelReasonsAtom);

export type CancellationResult = {
  success: boolean;
  reason?: string;
  comments: string;
  canceledItems: any[];
};

export const cancelResultAtom = atom<CancellationResult | undefined>(undefined);

export const ordersAtom = atom<Promise<Order[]>>(async (get) => {
  const userAccessToken = get(customerAccessTokenAtom);

  if (userAccessToken) {
    const response = (await API.graphql({
      query: getOrders,
      variables: {
        id: userAccessToken,
        store: "innoflex-shopping-test.myshopify.com",
      },
    })) as GraphQLResult<{
      orders: Order[];
    }>;

    return response.data?.orders || [];
  }
  return [];
});

export const loadableOrdersAtom = loadable(ordersAtom);

export const ordersAtom2 = atomWithDefault<Order[] | Promise<Order[]>>(
  async (get) => {
    const userAccessToken = get(customerAccessTokenAtom);
    console.log("Customer Access Token =>", userAccessToken);
    if (userAccessToken) {
      const response = (await API.graphql({
        query: getOrders2,
        variables: {
          customerAccessToken: userAccessToken,
        },
      })) as GraphQLResult<{
        customer: {
          orders: {
            edges: {
              node: Order;
            }[];
          };
        };
      }>;
      // console.log("Response of Order data:",response);
      const orders = (response.data?.customer.orders.edges || []).map(
        (edge) => edge.node
      );
      // return { orders: orders, customer: response.data?.customer } ;

      return orders;
    }

    // if (userAccessToken) {
    //   const response = (await API.graphql({
    //     query: getCustomerOrderDetails,
    //     variables: {
    //       customerAccessToken: userAccessToken,
    //     },
    //   })) as GraphQLResult<{
    //     customer: {
    //       orders: {
    //         edges: {
    //           node: Order;
    //         }[];
    //       };
    //     };
    //   }>;

    //   console.log(response);

    //   const orders = (response.data?.customer.orders.edges || []).map(
    //     (edge) => edge.node
    //   );

    //   return orders;
    // }
    return [];
  }
);

export const selectedOrderIdAtom = atom<string | undefined>(undefined);

export const selectedOrderAtom = atom<Promise<Order | undefined>>(
  async (get) => {
    const orderId = get(selectedOrderIdAtom);
    const userAccessToken = get(customerAccessTokenAtom);

    // if (orderId && userAccessToken) {
    //   const response = (await API.graphql({
    //     query: getOrder,
    //     variables: {
    //       id: orderId,
    //       cid: userAccessToken,
    //       store: "4wd-24-7-store-dev.myshopify.com",
    //     },
    //   })) as GraphQLResult<{ order: Order }>;

    //   return response.data?.order;
    // }

    if(orderId && userAccessToken) {
      const response = (await API.graphql({
        query: getOrders2, 
        variables: {
          customerAccessToken: userAccessToken,
        },
      })) as GraphQLResult<{
        customer: {
          orders: {
            edges: {
              node: Order;
            }[];
          };
        };
      }>;
      const orders = (response.data?.customer.orders.edges || []).map(
        (edge) => edge.node
      );
      const targetOrder = orders.find(order => order.id.includes(orderId));
      console.log({targetOrder});
      
      return targetOrder;
    }



    return undefined;
  }
);

export const loadableSelectedOrderAtom = loadable(selectedOrderAtom);
