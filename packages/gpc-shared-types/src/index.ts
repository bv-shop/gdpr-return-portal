/**
 * GPC Types
 */

export type TrackingEvent = {
  createdAt: string;
  location: string;
  message: string;
};

export type OrderItemData = {
  id: string;
  title: string;
  price: string;
  currency: string;
  quantity: number;
};

export interface Edges {
  node: {
    id: string;
    title: string;
    variant: {
      priceV2: {
        amount: string;
        currencyCode: string;
      };
    };
    quantity: number;
  }
}

export interface OrderItem {
  edges: Edges[];
  id: string;
  title: string;
  variant: {
    price: {
      amount: string;
      currencyCode: string;
    };
    image: {
      url: string;
    }
  };
  priceV2: {
    amount: string;
    currencyCode: string;    
  };
  quantity: number;
}
export type FulfillmentLineItem = OrderItem & {
  infoMessages: string[];
  preshippingEvents: TrackingEvent[];
};

export type Fulfillment = {
  id: string;
  trackingNumber: string;
  courierName: string;
  items: FulfillmentLineItem[];
  trackingUrl?: string;
  shipmentStatus?: string;
  trackingEvents: TrackingEvent[];
};

export type Order = {
  id: string;
  items: Array<{}>;
  name: string;
  createdAt: string;
  meta: string;
  lineItems: {
  edges: Array<{
    node: {
      id: string;
      title: string;
      quantity: number;
      variant: {
        id: string;
        title: string;
        priceV2: {
          amount: string;
          currencyCode: string;
        };
        sku: string;
      };
    };
  }>;
};
  total: Money;
  subtotalPrice: Money;
  totalShippingPrice: Money;
  totalTax: Money;
  fulfillments: Fulfillment[];
  shippingAddress: Address;
  paymentDetails: PaymentDetails;
  fulfillmentStatus: string;
  processedAt: string;
  totalPrice: Money;
};

// export interface Order {
//   id: string;
//   name: string;
//   totalPriceV2: {
//     amount: string;
//     currencyCode: string;
//   };
//   processedAt: string;
//   fulfillmentStatus: string;
//   lineItems: {
//     edges: Array<{
//       node: {
//         id: string;
//         title: string;
//         quantity: number;
//         variant: {
//           id: string;
//           title: string;
//           priceV2: {
//             amount: string;
//             currencyCode: string;
//           };
//           sku: string;
//         };
//       };
//     }>;
//   };
//   shippingAddress: {
//     firstName: string;
//     lastName: string;
//     address1: string;
//     city: string;
//     province: string;
//     zip: string;
//     country: string;
//   };
// }

export type Money = {
  amount: string;
  currency: string;
};

export type PaymentDetails = {
  creditCardNumber: string;
  creditCardCompany: string;
};

export type Address = {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  country: string;
  zip: string;
};

type SideBarItem = {
  id: string;
  label: string;
  url: string;
};

export type SideBarMenu = {
  id: string;
  header: string;
  items: SideBarItem[];
};

/**
 * Shopify Types
 */

export type ShopifyLineItem = {
  id: string;
  title: string;
  quantity: string;
  price_set: {
    presentment_money: {
      amount: string;
      currency_code: string;
    };
  };
};

export type ShopifyFulfillment = {
  id: string;
  tracking_number: string;
  tracking_company: string;
  shipment_status: string;
  line_items: ShopifyLineItem[];
};

export type ShopifyOrder = {
  id: string;
  name: string;
  created_at: string;
  customer: {
    id: string;
  };
  total_price_set: {
    presentment_money: {
      amount: string;
      currency_code: string;
    };
  };
  subtotal_price_set: {
    presentment_money: {
      amount: string;
      currency_code: string;
    };
  };
  shipping_address: {
    first_name: string;
    last_name: string;
    address1: string;
    address2: string;
    city: string;
    province: string;
    country: string;
    zip: string;
  };
  total_tax_set: {
    presentment_money: {
      amount: string;
      currency_code: string;
    };
  };
  total_discounts_set: {
    presentment_money: {
      amount: string;
      currency_code: string;
    };
  };
  total_shipping_price_set: {
    presentment_money: {
      amount: string;
      currency_code: string;
    };
  };
  payment_details: {
    credit_card_number: string;
    credit_card_company: string;
  };
  refunds: {
    refund_line_items: ShopifyLineItem[];
  }[];
  line_items: ShopifyLineItem[];
  fulfillments: ShopifyFulfillment[] | null;
};

export type ShopifyFulfillmentOrderLineItem = {
  id: number;
  shop_id: number;
  fulfillment_order_id: number;
  line_item_id: number;
  inventory_item_id: number;
  quantity: number;
  fulfillable_quantity: number;
  variant_id: number;
};

export type ShopifyFulfillmentOrderStatus =
  | "open"
  | "in_progress"
  | "scheduled"
  | "canceled"
  | "closed"
  | "on_hold"
  | "incomplete";

export type ShopifyFulfillmentOrder = {
  assigned_location_id: number;
  destination: {
    id: number;
    address1: string;
    address2: string;
    city: string;
    company: string;
    country: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    province: string;
    zip: string;
  };
  fulfill_at: string;
  fulfill_by: string;
  fulfillment_holds: {
    reason: string;
    reason_notes: string;
  }[];
  id: number;
  order_id: number;
  line_items: ShopifyFulfillmentOrderLineItem[];
  status: ShopifyFulfillmentOrderStatus;
};

export type ShopifyMetaField = {
  id: string;
  key: string;
  namespace: string;
  value: string;
  type: string;
  owner_id: string;
  owner_resource: string;
  created_at: string;
};

/**
 * Jungle
 */
export type JungleEvent = {
  orderId: string;
  objectId: string;
  type: string;
  timestamp: string;
  location?: string;
  user?: string;
  description: string;
};

export type JungleInfo = {
  objectType: string;
  objectId: string;
  type: string;
  value: string;
};

export type JungleMetaField = {
  events: JungleEvent[];
  info: JungleInfo[];
};

/**
 * Aftership Types
 */

export type AftershipTrackingEvent = {
  checkpoint_time: string;
  location: string;
  message: string;
};

export type AftershipTracking = {
  checkpoints: AftershipTrackingEvent[];
  courier_tracking_link: string;
};
