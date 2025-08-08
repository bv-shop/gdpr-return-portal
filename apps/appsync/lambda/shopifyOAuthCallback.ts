import fetch from "node-fetch";
import { APIGatewayEvent } from "aws-lambda";
import {
  retrieveShopifyCredentials,
  updateAccessTokenSecret,
} from "../lib/awsUtils";
import { verifyShopifyRequestSignature } from "../lib/shopifyUtils";

exports.handler = async function (event: APIGatewayEvent) {
  console.log("request:", JSON.stringify(event, undefined, 2));

  const shopifyCredentialsSecretName =
    process.env.SHOPIFY_CLIENT_CREDENTIALS_SECRET_NAME;
  const shopifyCredentials = await retrieveShopifyCredentials(
    shopifyCredentialsSecretName
  );

  const queryString = event.queryStringParameters || {};
  verifyShopifyRequestSignature(queryString, shopifyCredentials.clientSecret);

  const authorizationCode = queryString.code;
  const tokenExchangeUrl = `https://${queryString.shop}/admin/oauth/access_token?client_id=${shopifyCredentials.clientId}&client_secret=${shopifyCredentials.clientSecret}&code=${authorizationCode}`;

  const tokenExchangeResponse = await fetch(tokenExchangeUrl, {
    method: "POST",
  });

  if (!tokenExchangeResponse.ok) {
    throw new Error(
      `Failed to exchange authorization code for access token: ${tokenExchangeResponse.statusText}`
    );
  }

  const jsonResponse = (await tokenExchangeResponse.json()) as {
    access_token: string;
    scopes: string[];
  };

  updateAccessTokenSecret(
    process.env.SHOPIFY_ACCESS_TOKEN_SECRET_NAME,
    jsonResponse.access_token
  );

  return {
    statusCode: 302,
    headers: {
      Location: `https://${queryString.shop}/admin/apps`,
    },
  };
};

/*
"queryStringParameters": {
        "code": "fcb5260c2e8ebbe20800122759eba827",
        "hmac": "c999d99ac1fc81f4184e4929735a05a7951d7524d571d53f8f57b6efd286e0c1",
        "host": "YWRtaW4uc2hvcGlmeS5jb20vc3RvcmUvaW5ub2ZsZXgtc2hvcHBpbmctdGVzdA",
        "shop": "innoflex-shopping-test.myshopify.com",
        "timestamp": "1677667273"
    },
    "multiValueQueryStringParameters": {
        "code": [
            "fcb5260c2e8ebbe20800122759eba827"
        ],
        "hmac": [
            "c999d99ac1fc81f4184e4929735a05a7951d7524d571d53f8f57b6efd286e0c1"
        ],
        "host": [
            "YWRtaW4uc2hvcGlmeS5jb20vc3RvcmUvaW5ub2ZsZXgtc2hvcHBpbmctdGVzdA"
        ],
        "shop": [
            "innoflex-shopping-test.myshopify.com"
        ],
        "timestamp": [
            "1677667273"
        ]
    },

*/

// https://6335b0t0h9.execute-api.ap-southeast-2.amazonaws.com/prod/gpc-returns/oauth-callback?code=fcb5260c2e8ebbe20800122759eba827&hmac=c999d99ac1fc81f4184e4929735a05a7951d7524d571d53f8f57b6efd286e0c1&host=YWRtaW4uc2hvcGlmeS5jb20vc3RvcmUvaW5ub2ZsZXgtc2hvcHBpbmctdGVzdA&shop=innoflex-shopping-test.myshopify.com&timestamp=1677667273
