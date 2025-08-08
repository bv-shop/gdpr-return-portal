#!/bin/sh
set -x -e

pnpm run cdk-deploy

export STACK_NAME=`cat cdk-outputs.json | jq 'keys' | jq first`
export APP_BUCKET=`cat cdk-outputs.json | jq .$STACK_NAME.ReturnsAppBucketName`

echo "Deploying to $STACK_NAME"
echo "App Bucket: $APP_BUCKET"

npm run post-deploy
