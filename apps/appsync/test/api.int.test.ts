import fetch from 'node-fetch';

import cdkOutput from '../cdk-outputs.json';

const loginGraphql = `mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
    customerAccessTokenCreate(input: $input) {
        customerAccessToken {
        accessToken
        expiresAt
        }
        customerUserErrors {
        code
        field
        message
        }
    }
}`;

if (process.env.GPC_SHOPIFY_DOMAIN === undefined) {
  throw new Error("GPC_SHOPIFY_DOMAIN is not defined");
}
const storeUrl = process.env.GPC_SHOPIFY_DOMAIN;

if (process.env.GPC_SHOPIFY_STOREFRONT_KEY === undefined) {
  throw new Error("GPC_SHOPIFY_STOREFRONT_KEY is not defined");
}
const shopifyStorefrontKey = process.env.GPC_SHOPIFY_STOREFRONT_KEY;

describe("Returns Portal API Access", () => {
  let userAccessToken = "";
  let options = {
    headers: {
      "X-Shopify-Storefront-Access-Token": shopifyStorefrontKey,
      "Content-Type": "application/json",
    },
  };

  beforeAll(async () => {
    const url = `https://${storeUrl}/api/2022-04/graphql.json`;
    const body: any = JSON.stringify({
      query: loginGraphql,
      variables: {
        input: { email: "david.middleton@gmail.com", password: "Bromide90" },
      },
    });

    const response = await fetch(url, { method: "POST", body, ...options });

    expect(response.status).toBe(200);
    const {
      data: { customerAccessTokenCreate },
    } = await response.json();
    console.log(customerAccessTokenCreate);
    userAccessToken = customerAccessTokenCreate.customerAccessToken.accessToken;
  });

  test("Valid User Access Token", async () => {
    expect(userAccessToken.length).toBeGreaterThan(0);
  });

  test("Get Customer", async () => {
    const getCustomersOrder = `
      query GetOrder($customerAccessToken: String!) {
          customer(customerAccessToken: $customerAccessToken) {
            id
            email
            firstName
            lastName
          }
        }
      `;

    const response = await fetch(
      cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIURL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key":
            cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIKey,
        },
        body: JSON.stringify({
          query: getCustomersOrder,
          variables: {
            customerAccessToken: userAccessToken,
          },
        }),
      }
    );

    expect(response.status).toEqual(200);
    const result = (await response.json()) as any;
    expect(result.errors).toBeUndefined();
    expect(result.data).toBeDefined();
    expect(result.data.customer.email).toBe("david.middleton@gmail.com");
  });

  test("Get Orders", async () => {
    const getCustomersOrder = `
        query GetOrder($customerAccessToken: String!) {
            customer(customerAccessToken: $customerAccessToken) {
              id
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
                            title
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

    const response = await fetch(
      cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIURL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key":
            cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIKey,
        },
        body: JSON.stringify({
          query: getCustomersOrder,
          variables: {
            customerAccessToken: userAccessToken,
          },
        }),
      }
    );

    expect(response.status).toEqual(200);
    const result = (await response.json()) as any;
    expect(result.errors).toBeUndefined();
    expect(result.data).toBeDefined();
    expect(result.data.customer.email).toBeUndefined();
  });

  // Return and Cancel Order Item
  
  test("Cancel Order Item", async () => {
    const cancelOrderItem = `
    mutation returnCancel($id: ID!) {
      returnCancel(id: $id) {
        return {
          id
        }
        userErrors {
          field
          message
        }
      }
    }
        `;

    const response = await fetch(
      cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIURL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key":
            cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIKey,
        },
        body: JSON.stringify({
          query: cancelOrderItem,
          variables: {
            id: "5251856498755",
            notifyCustomer: "true"
          },
        }),
      }
    );

    expect(response.status).toEqual(200);
    const result = (await response.json()) as any;
    expect(result.errors).toBeUndefined();
    expect(result.data).toBeDefined();
    // expect(result.data.customer.email).toBeUndefined();
  });




  test("Get Customer Through CloudFront", async () => {
    const getCustomersOrder = `
      query GetOrder($customerAccessToken: String!) {
          customer(customerAccessToken: $customerAccessToken) {
            id
            email
            firstName
            lastName
          }
        }
      `;

    const response = await fetch(
      cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIURL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key":
            cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIKey,
        },
        body: JSON.stringify({
          query: getCustomersOrder,
          variables: {
            customerAccessToken: userAccessToken,
          },
        }),
      }
    );

    expect(response.status).toEqual(200);
    const result = (await response.json()) as any;
    expect(result.errors).toBeUndefined();
    expect(result.data).toBeDefined();
    expect(result.data.customer.email).toBe("david.middleton@gmail.com");
  });

  test("Kishan's get customer order test", async () => {
    const testQuery = `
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
                    title
                }
              }
            }
          }
        }
      }
    }
  }
}`;
    const response = await fetch(
      cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIURL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key":
            cdkOutput["dev-shopify-app-customer-service"].GraphQLAPIKey,
        },
        body: JSON.stringify({
          query: testQuery,
          variables: {
            customerAccessToken: userAccessToken,
          },
        }),
      }
    );

    const result = (await response.json()) as any;
    expect(result.errors).toBeUndefined();
    expect(result.data.customer).toBeDefined();
  });
});
