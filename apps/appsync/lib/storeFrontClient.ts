import fetch from "node-fetch";
const store = process.env.STORE_URL || "4wd-24-7-store-dev.myshopify.com";
const storeFrontAccessToken = process.env.STORE_FRONT_ACCESS_TOKEN || "";
const adminAccessToken = process.env.ADMIN_ACCESS_TOKEN || "";

export const sendAdminRequest = async <T>(
  query: string,
  variables: any
): Promise<T> => {
  console.log("query: ", query);
  console.log("variables: ", variables);

  const response = await fetch(
    `https://${store}/admin/api/2021-04/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": adminAccessToken,
      },
      body: JSON.stringify({
        query,
        variables,
      }),
    }
  );

  const json = (await response.json()) as { errors?: any; data: T };

  console.log("json: ", json);

  if (json.errors) {
    throw new Error(JSON.stringify(json.errors));
  }

  return json.data;
};

export const sendGraphQLRequest = async <T>(
  query: string,
  variables: any
): Promise<T> => {
  console.log("query: ", query);
  console.log("variables: ", variables);

  const response = await fetch(`https://${store}/api/2021-04/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storeFrontAccessToken,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  const json = (await response.json()) as { errors?: any; data: T };

  console.log("json: ", json);

  if (json.errors) {
    throw new Error(JSON.stringify(json.errors));
  }

  return json.data;
};
