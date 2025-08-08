import { writeFileSync } from 'fs';
import path from 'path';

import {
  AppSyncClient,
  ListApiKeysCommand,
  UpdateApiKeyCommand,
} from '@aws-sdk/client-appsync';

import cdkOutputs from '../cdk-outputs.json';

const stackName: string = Object.keys(cdkOutputs)[0];
const env: any = (cdkOutputs as any)[stackName];

(async () => {
  // Try to extend API Key expiration
  const appSyncClient = new AppSyncClient({ region: env.GraphQLAPIRegion });

  const apiKey = await appSyncClient.send(
    new ListApiKeysCommand({ apiId: env.GraphQLAPIId })
  );

  if (apiKey.apiKeys && apiKey.apiKeys.length > 0) {
    const apiKeyId = apiKey.apiKeys[0].id;

    if (!apiKeyId) {
      console.log("No API Key ID found");
      return;
    }

    await appSyncClient.send(
      new UpdateApiKeyCommand({
        apiId: env.GraphQLAPIId,
        id: apiKeyId,
        expires: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60, // 365 days
      })
    );

    console.log("API Key expiration extended");
  } else {
    console.log("No API Keys found");
  }
})();

const awsExports = {
  aws_appsync_region: env.GraphQLAPIRegion,
  aws_appsync_authenticationType: env.GraphQLAPIauthenticationType,
  aws_appsync_graphqlEndpoint: env.GraphQLAPIURL,
  aws_appsync_apiKey: env.GraphQLAPIKey,
};
const fp = path.resolve(__dirname, "..", "aws-exports.ts");
const params = `const awsmobile = ${JSON.stringify(
  awsExports,
  null,
  2
)};\n\nexport default awsmobile;\n`;
console.log(`Writing to ${fp}:\n${params}\n`);
writeFileSync(fp, params);
