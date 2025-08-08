export const getCustomer = /* GraphQL */ `
  query GetCustomer($id: ID!, $store: String!) {
    customer(id: $id, store: $store) {
      id
      orders {
        id
        name
        total {
          amount
          currency
        }
        createdAt
        fulfillments {
          id
          trackingNumber
          courierName
          shipmentStatus
          items {
            id
            title
            quantity
            price
            currency
          }
          trackingEvents {
            createdAt
            location
            message
          }
        }
        items {
          id
          title
          quantity
          price
          currency
        }
      }
    }
  }
`;

export const getOrders = /* GraphQL */ `
  query GetOrders($cid: ID!, $store: String!) {
    orders(cid: $cid, store: $store) {
      id
      name
      total {
        amount
        currency
      }
      createdAt
      fulfillments {
        id
        trackingNumber
        courierName
        shipmentStatus
        items {
          id
          title
          quantity
          price
          currency
        }
        trackingEvents {
          createdAt
          location
          message
        }
      }
      items {
        id
        title
        quantity
        price
        currency
      }
    }
  }
`;

// processedAt
// shippingAddress {
//   address1
//   address2
//   city
//   country
//   firstName
//   lastName
//   phone
//   province
//   zip
// }
export const getOrders2 = /* GraphQL */ `
  query GetOrder($customerAccessToken: String!) {
    customer(customerAccessToken: $customerAccessToken) {
      id
      email
      firstName
      lastName
      orders(first: 10) {
        edges {
          node {
            id
            name
            processedAt
            shippingAddress {
              address1
              address2
              city
              country
              firstName
              lastName
              phone
              province
              zip
            }
            totalPrice {
              amount
              currencyCode
            }
            totalTax {
              amount
              currencyCode
            }
            totalShippingPrice {
              amount
              currencyCode
            }
            subtotalPrice {
              amount
              currencyCode
            }
            currencyCode
            lineItems(first: 10) {
              edges {
                node {
                  title
                  currentQuantity
                  variant {
                    id
                    image {
                      url
                    }
                    title
                    price {
                      amount 
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const getOrder = /* GraphQL */ `
  query GetOrder($id: ID!, $cid: ID!, $store: String!) {
    order(id: $id, cid: $cid, store: $store) {
      id
      name
      total {
        amount
        currency
      }
      subTotal {
        amount
        currency
      }
      shippingTotal {
        amount
        currency
      }
      totalDiscounts {
        amount
        currency
      }
      totalTax {
        amount
        currency
      }
      paymentDetails {
        creditCardNumber
        creditCardCompany
      }
      shippingAddress {
        firstName
        lastName
        address1
        address2
        city
        province
        country
        zip
      }
      createdAt
      fulfillments {
        id
        trackingNumber
        trackingUrl
        courierName
        shipmentStatus
        items {
          id
          title
          quantity
          price
          currency
          infoMessages
          preshippingEvents {
            createdAt
            location
            message
          }
        }
        trackingEvents {
          createdAt
          location
          message
        }
      }
      items {
        id
        title
        quantity
        price
        currency
      }
    }
  }
`;

/**
 * Get Customers Orders GraphQL
 */

// export const getCustomersOrder = `
// query GetCustomerOrders($customerAccessToken: String!) {
//   customer(customerAccessToken: $customerAccessToken) {
//     id
//     orders(first: 10) {
//       edges {
//         node {
//           id
//           name
//           processedAt
//           totalPriceV2 {
//             amount
//             currencyCode
//           }
//           financialStatus
//           fulfillmentStatus
//           lineItems(first: 5) {
//             edges {
//               node {
//                 title
//                 quantity
//                 variant {
//                   id
//                   priceV2 {
//                     amount
//                     currencyCode
//                   }
//                 }
//               }
//             }
//           }
//         }
//       }
//     }
//   }
// }
// `;

export const getCustomersOrder = `
query GetCustomerOrders($customerAccessToken: String!) {
  customer(customerAccessToken: $customerAccessToken) {
    id
    orders(first: 100) {
      edges {
        node {
          id
          name
          processedAt
          totalPriceV2 {
            amount
            currencyCode
          }
          financialStatus
          fulfillmentStatus
          shippingAddress{
            address1
            address2
            city
            country
            firstName
            lastName
            phone
            province
        }
          lineItems(first: 100) {
            edges {
              node {
                title
                quantity
                variant {
                  id
                  title
                  priceV2 {
                    amount
                    currencyCode
                  }
                  sku
                }
              }
            }
          }
        }
      }
    }
  }
}
`;

/* GraphQL Query */
export const getCustomerOrderDetails = `
query GetCustomerOrders($customerAccessToken: String!) {
  customer(customerAccessToken: $customerAccessToken) {
    id
    orders(first: 100) {
      edges {
        node {
          legacyId: id
          name
          processedAt
          totalPriceV2 {
            amount
            currencyCode
          }
          financialStatus
          fulfillmentStatus
          lineItems(first: 100) {
            edges {
              node {
                title
                quantity
                variant {
                  id
                  title
                  priceV2 {
                    amount
                    currencyCode
                  }
                  sku
                }
              }
            }
          }
        }
      }
    }
  }
}    
`;

/**
 * Get Customer Details
 * Date: 2-August-2023
 */
// const GetCustomerDetails = `
// query {
//   customer(customerAccessToken: $customerAccessToken) {
//     id
//     firstName
//     lastName
//     acceptsMarketing
//     email
//     phone
//   }
// }`;

/**
 * Get Customer Details
 * Date: 2-August-2023
 */

export const GetCustomerDetails = `
query GetCustomer($customerAccessToken: String!) {
  customer(customerAccessToken: $customerAccessToken) {
    id
  }
}`;
