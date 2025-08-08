#!/bin/sh
set -x -e

export CDK_OUTPUT=../appsync/cdk-outputs.json
export STACK_NAME=`cat $CDK_OUTPUT | jq 'keys' | jq first`
export APP_BUCKET=`cat $CDK_OUTPUT | jq .$STACK_NAME.ReturnsAppBucketName | sed 's/"//g'`
export CLOUDFRONT_DISTRIBUTION_ID=`cat $CDK_OUTPUT | jq .$STACK_NAME.ReturnsAppDistributionId | sed 's/"//g'`

echo "Sync to S3 $APP_BUCKET"
aws s3 sync dist s3://$APP_BUCKET --delete

echo "Invalidate CloudFront"
aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_DISTRIBUTION_ID --paths "/*"
