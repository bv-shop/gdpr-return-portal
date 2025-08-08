import { SecretsManager } from "aws-sdk";
import * as crypto from "node:crypto";
import { APIGatewayEvent } from "aws-lambda";
import { verifyShopifyRequestSignature } from "../lib/shopifyUtils";
import { retrieveShopifyCredentials } from "../lib/awsUtils";

exports.handler = async function (event: APIGatewayEvent) {
  console.log("Received request to install Shopify App", event);

  const queryString = event.queryStringParameters || {};

  const shopifyCredentialsSecretName =
    process.env.SHOPIFY_CLIENT_CREDENTIALS_SECRET_NAME;

  const shopifyCredentials = await retrieveShopifyCredentials(
    shopifyCredentialsSecretName
  );

  verifyShopifyRequestSignature(queryString, shopifyCredentials.clientSecret);

  // Update this for additional scopes
  const scopes = [
    "read_customers",
    "read_orders",
    "write_orders",
    "read_fulfillments",
    "read_assigned_fulfillment_orders",
    "read_all_orders",
  ];

  const redirectUrl = `https://${
    queryString.shop
  }/admin/oauth/authorize?client_id=${
    shopifyCredentials.clientId
  }&scope=${scopes.join(",")}&redirect_uri=${
    process.env.REDIRECT_URI
  }&nonce=gpc-nonce`;

  // });

  return {
    statusCode: 302,
    headers: {
      Location: redirectUrl,
    },
  };
};
