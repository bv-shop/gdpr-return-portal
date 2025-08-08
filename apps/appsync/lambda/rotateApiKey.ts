import AWS from "aws-sdk";

// Rotate appsync API Key

const appsync = new AWS.AppSync();

const rotateApiKey = async (apiId: string, bucketName: string) => {
  const { apiKeys } = await appsync.listApiKeys({ apiId }).promise();

  if (!apiKeys || apiKeys.length === 0) {
    throw new Error("No API Keys found");
  }

  // 1 year expires
  const expires = new Date();
  expires.setDate(expires.getDate() + 365);
  expires.setHours(0, 0, 0);
  expires.setMilliseconds(0);

  // New API Key
  await appsync
    .createApiKey({ apiId, expires: expires.getTime() / 1000 })
    .promise();

  // List all api key
  const { apiKeys: newApiKeys } = await appsync
    .listApiKeys({ apiId })
    .promise();

  if (!newApiKeys || newApiKeys.length === 0) {
    throw new Error("No API Keys found");
  }

  // Delete expired API Keys
  await Promise.all(
    apiKeys
      .filter((key) => key.expires && key.expires < Date.now())
      .map(
        (key) => key.id && appsync.deleteApiKey({ apiId, id: key.id }).promise()
      )
      .filter((promise) => promise)
  );

  // Write all API Keys to file for frontend to load
  const apiKeyFile = `export const API_KEYS = ${JSON.stringify(
    newApiKeys.map((key) => key.id)
  )};`;

  // Write file to S3 and make it public accessible
  const s3 = new AWS.S3();
  await s3
    .putObject({
      Bucket: bucketName,
      Key: "api-keys.ts",
      Body: apiKeyFile,
      ContentType: "text/javascript",
      // ACL: "public-read",
    })
    .promise();
};

// Lambda hnalder for scheduled event
export const handler = async () => {
  const apiId = process.env.API_ID || "";
  const bucketName = process.env.BUCKET_NAME || "";

  await rotateApiKey(apiId, bucketName);
};
