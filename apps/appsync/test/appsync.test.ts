import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';

import * as Appsync from '../lib/appsync-stack';

describe('Appsync Stack', () => {
    let template:any;

    beforeAll(() => {
        const app = new cdk.App();
        const stack = new Appsync.AppsyncStack(app, 'MyTestStack');
        template = Template.fromStack(stack);
    });

    test('AppSync Schema Created', () => {
        template.hasResourceProperties('AWS::AppSync::GraphQLSchema', { });
    });

    test("AppSync API Created", () => {
        template.hasResourceProperties('AWS::AppSync::GraphQLApi', { Name: "gpc-returns-appsync-api", AuthenticationType: "API_KEY" });
    });

    test("AppSync API Key Created", () => {
        template.hasResourceProperties('AWS::AppSync::ApiKey', {  });
    });

    test("Application Deployment Bucket Created And Private", () => {
        template.hasResourceProperties('AWS::S3::Bucket', { 
            PublicAccessBlockConfiguration: {
                BlockPublicAcls: true,
                BlockPublicPolicy: true,
                IgnorePublicAcls: true,
                RestrictPublicBuckets: true,
            }
        });
        template.hasOutput("ReturnsAppBucketName", {});
    });

    test("Application Cloudfront Distribution Created", () => {
        template.hasResourceProperties('AWS::CloudFront::Distribution', {
            DistributionConfig: {
                Aliases: [ process.env.GPC_DOMAIN_NAME ],
                Enabled: true,
                HttpVersion: "http2",
            }
         });
    });
});
