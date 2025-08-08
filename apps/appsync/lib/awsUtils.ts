import { SecretsManager } from "aws-sdk";

const secretsmanager = new SecretsManager();

export const retrieveShopifyCredentials = async (
  shopifyCredentialsSecretArn: string | undefined
) => {
  if (!shopifyCredentialsSecretArn) {
    throw new Error("Missing SHOPIFY_CLIENT_CREDENTIALS_SECRET_NAME");
  }

  const shopifyClientSecret = await secretsmanager
    .getSecretValue({
      SecretId: shopifyCredentialsSecretArn,
    })
    .promise();

  if (!shopifyClientSecret.SecretString) {
    throw new Error("Shopify Client Credentials are missing from the stack");
  }

  if (shopifyClientSecret.SecretString === "not-initialized") {
    throw new Error(
      "Shopify Client Credentials are not configured in the stack. You can get the credentials from the Shopify Partner Dashboard"
    );
  }

  return JSON.parse(shopifyClientSecret.SecretString) as {
    clientId: string;
    clientSecret: string;
  };
};

export const updateAccessTokenSecret = async (
  shopifyAccessTokenSecretArn: string | undefined,
  accessToken: string
) => {
  if (!shopifyAccessTokenSecretArn) {
    throw new Error("Missing SHOPIFY_ACCESS_TOKEN_SECRET_NAME");
  }

  console.log("Updating access token secret", shopifyAccessTokenSecretArn);

  await secretsmanager
    .putSecretValue({
      SecretId: shopifyAccessTokenSecretArn,
      SecretString: accessToken,
    })
    .promise();
};

export const getShopifyAccessToken = async () => {
  const shopifyAccessTokenSecretArn =
    process.env.SHOPIFY_ACCESS_TOKEN_SECRET_NAME;

  if (!shopifyAccessTokenSecretArn) {
    throw new Error("Missing SHOPIFY_ACCESS_TOKEN_SECRET_NAME");
  }

  const shopifyAccessToken = await secretsmanager
    .getSecretValue({
      SecretId: shopifyAccessTokenSecretArn,
    })
    .promise();

  if (!shopifyAccessToken.SecretString) {
    throw new Error("Shopify Access Token is missing from the stack");
  }

  if (shopifyAccessToken.SecretString === "not-initialized") {
    throw new Error(
      "Shopify Access Token is not configured in the stack. You can get the credentials from the Shopify Partner Dashboard"
    );
  }

  return shopifyAccessToken.SecretString;
};
