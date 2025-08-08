import * as cdk from 'aws-cdk-lib';
import { SecretValue } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigateway';
import * as appsync from 'aws-cdk-lib/aws-appsync';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as cfront from 'aws-cdk-lib/aws-cloudfront';
import * as cfOrigins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';
import path = require('path');

export class AppsyncStack extends cdk.Stack {
  public domainName: string;
  public authDomainName: string;
  public shopifyStorefrontToken: string;
  public shopifyAdminAccessToken: string;
  public certificate: acm.ICertificate;
  public webHostingBucket: s3.Bucket;
  public distribution: cfront.Distribution;
  public shopifyAccessTokenSecret: secretsmanager.ISecret;
  public redirectUri: string;
  public api: appsync.GraphqlApi;
  public apiHostName: string;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    if (process.env.GPC_DOMAIN_NAME === undefined) {
      throw new Error("GPC_DOMAIN_NAME environment variable is not set");
    }

    this.domainName = process.env.GPC_DOMAIN_NAME || "not-initialized";
    this.authDomainName = "auth." + this.domainName;

    if (process.env.GPC_CERT_ARN === undefined) {
      throw new Error("GPC_CERT_ARN environment variable is not set");
    }

    if (process.env.GPC_MULTIPASS_KEY === undefined) {
      throw new Error("GPC_MULTIPASS_KEY environment variable is not set");
    }

    if (process.env.GPC_SHOPIFY_ADMIN_ACCESS_TOKEN === undefined) {
      throw new Error(
        "GPC_SHOPIFY_ADMIN_ACCESS_TOKEN environment variable is not set"
      );
    }
    this.shopifyAdminAccessToken = process.env.GPC_SHOPIFY_ADMIN_ACCESS_TOKEN;

    if (process.env.GPC_SHOPIFY_STOREFRONT_KEY === undefined) {
      throw new Error(
        "GPC_SHOPIFY_STOREFRONT_KEY environment variable is not set"
      );
    }
    this.shopifyStorefrontToken = process.env.GPC_SHOPIFY_STOREFRONT_KEY;

    const certificateArn = process.env.GPC_CERT_ARN || "not-initialized";
    this.certificate = acm.Certificate.fromCertificateArn(
      this,
      "apiDomainCert",
      certificateArn
    );

    console.log(
      `Deploying to:\n\t` +
        `Base App: ${this.domainName} - Cloudfront/S3 bucket\n\t` +
        `API: ${this.domainName}/graphql - AppSync API for returns\n\t` +
        `Auth: ${this.authDomainName} - Oauth2.0 for Shopify - deprecated\n` +
        `Certificate:\n\t` + `ARN: ${certificateArn}\n`
    );

    this.shopifyInstallApi();
    this.appsync();
    this.webHosting();

    new cdk.CfnOutput(this, "GraphQLAPIURL", { value: this.api.graphqlUrl });
    new cdk.CfnOutput(this, "GraphQLAPINiceURL", {
      value: `https://${this.domainName}/graphql`,
    });
    new cdk.CfnOutput(this, "GraphQLAPIKey", { value: this.api.apiKey || "" });
    new cdk.CfnOutput(this, "GraphQLAPIauthenticationType", {
      value: "API_KEY",
    });
    new cdk.CfnOutput(this, "GraphQLAPIId", { value: this.api.apiId });
    new cdk.CfnOutput(this, "GraphQLAPIRegion", { value: this.region });
    new cdk.CfnOutput(this, "ReturnsAppBucketName", {
      value: this.webHostingBucket.bucketName,
    });
    new cdk.CfnOutput(this, "ReturnsAppDistributionId", {
      value: this.distribution.distributionId,
    });
    new cdk.CfnOutput(this, "ReturnsAppDistributionDomainName", {
      value: this.distribution.domainName,
    });
    new cdk.CfnOutput(this, "ShopifyInstallUrl", {
      value: `https://${this.apiHostName}/prod/gpc-returns/install`,
    });
    new cdk.CfnOutput(this, "ShopifyCallbackUrl", { value: this.redirectUri });
  }

  appsync() {
    /**
     * Appsync API
     */
    this.api = new appsync.GraphqlApi(this, "Api", {
      name: "gpc-returns-appsync-api",
      authorizationConfig: {
        defaultAuthorization: {
          authorizationType: appsync.AuthorizationType.API_KEY,
        },
      },
      schema: appsync.SchemaFile.fromAsset(
        path.join(__dirname, "schema.graphql")
      ),
      xrayEnabled: true,
    });

    let environment = {
      STORE_URL: process.env.GPC_SHOPIFY_DOMAIN || "",
      STORE_FRONT_ACCESS_TOKEN: process.env.GPC_SHOPIFY_STOREFRONT_KEY || "",
      ADMIN_ACCESS_TOKEN: process.env.GPC_SHOPIFY_ADMIN_ACCESS_TOKEN || "",
    };

    /**
     * Appsync Resolvers
     */
    const getCustomerLambda = new nodeJsLambda.NodejsFunction(
      this,
      "getCustomerLambda",
      {
        entry: path.join(__dirname, "..", "lambda", "getCustomerByCAT.ts"),
        handler: "handler",
        runtime: lambda.Runtime.NODEJS_18_X,
        environment,
      }
    );

    const getCustomerDs = this.api.addLambdaDataSource(
      "customerDatasource",
      getCustomerLambda
    );
    getCustomerDs.createResolver("getCustomerResolver", {
      typeName: "Query",
      fieldName: "customer",
    });

    const cancelOrderLambda = new nodeJsLambda.NodejsFunction(
      this,
      "cancelOrderLambda",
      {
        entry: path.join(__dirname, "..", "lambda", "cancelOrderItems.ts"),
        handler: "handler",
        runtime: lambda.Runtime.NODEJS_18_X,
        environment,
      }
    );

    const cancelOrderDs = this.api.addLambdaDataSource(
      "cancelOrderDatasource",
      cancelOrderLambda
    );
    cancelOrderDs.createResolver("cancelOrderResolver", {
      typeName: "Mutation",
      fieldName: "orderItemsCancel",
    });
  }

  webHosting() {
    /** Web hosting bucket */
    this.webHostingBucket = new s3.Bucket(this, "ReturnsAppBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const oai = new cfront.OriginAccessIdentity(this, "ReturnsAppOAI", {
      comment: "OAI for Returns App CloudFront",
    });
    this.webHostingBucket.grantRead(oai);

    this.distribution = new cfront.Distribution(
      this,
      "ReturnsAppDistribution",
      {
        defaultRootObject: "index.html",
        errorResponses: [
          {
            httpStatus: 403,
            responseHttpStatus: 200,
            responsePagePath: "/index.html",
          },
          {
            httpStatus: 404,
            responseHttpStatus: 200,
            responsePagePath: "/index.html",
          },
        ],
        defaultBehavior: {
          origin: new cfOrigins.S3Origin(this.webHostingBucket, {
            originAccessIdentity: oai,
          }),
          viewerProtocolPolicy: cfront.ViewerProtocolPolicy.HTTPS_ONLY,
          responseHeadersPolicy: cfront.ResponseHeadersPolicy.CORS_ALLOW_ALL_ORIGINS
        },
        additionalBehaviors: {
          "/graphql": {
            origin: new cfOrigins.HttpOrigin(
              cdk.Fn.select(2, cdk.Fn.split("/", this.api.graphqlUrl)),
              {
                protocolPolicy: cfront.OriginProtocolPolicy.HTTPS_ONLY,
                originPath: "/graphql",
              }
            ),
            viewerProtocolPolicy: cfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
            allowedMethods: cfront.AllowedMethods.ALLOW_ALL,
            responseHeadersPolicy: cfront.ResponseHeadersPolicy.CORS_ALLOW_ALL_ORIGINS
          },
        },
        domainNames: [this.domainName],
        certificate: this.certificate,
      }
    );
  }

  shopifyInstallApi() {
    /**
     * Common Resources for Shopify OAuth Callback and Install Shopify App
     */

    const oathCallBackPath = "oauth-callback";
    const shopifyInstallApi = new apigw.RestApi(this, "ShopifyInstallApi");
    const gpcReturnsResource =
      shopifyInstallApi.root.addResource("gpc-returns");

    const shopifyClientCredentials = new secretsmanager.Secret(
      this,
      "ShopifyClientCredentialsSecret",
      {
        secretObjectValue: {
          clientId: SecretValue.unsafePlainText(
            process.env.GPC_SHOPIFY_CLIENT_ID || "not-initialized"
          ),
          clientSecret: SecretValue.unsafePlainText(
            process.env.GPC_SHOPIFY_CLIENT_SECRET || "not-initialized"
          ),
        },
      }
    );
    this.shopifyAccessTokenSecret = new secretsmanager.Secret(
      this,
      "ShopifyAccessTokenSecret",
      {
        secretStringValue: SecretValue.unsafePlainText("not-initialized"),
      }
    );

    const lambdaDefaults = {
      logRetention: 30,
      memorySize: 1024,
      timeout: cdk.Duration.seconds(30),
      bundling: {
        minify: true,
        sourceMap: false,
        externalModules: ["aws-sdk"],
      },
    };

    /**
     * Shopify OAuth Callback Endpoint Resources
     */

    const shopifyOAuthCallBackFunction = new nodeJsLambda.NodejsFunction(
      this,
      "ShopifyOAuthCallBackFunction",
      {
        runtime: lambda.Runtime.NODEJS_18_X,
        entry: "./lambda/shopifyOAuthCallback.ts",
        environment: {
          SHOPIFY_CLIENT_CREDENTIALS_SECRET_NAME:
            shopifyClientCredentials.secretName,
          SHOPIFY_ACCESS_TOKEN_SECRET_NAME:
            this.shopifyAccessTokenSecret.secretName,
        },
        ...lambdaDefaults,
      }
    );

    shopifyClientCredentials.grantRead(shopifyOAuthCallBackFunction);
    this.shopifyAccessTokenSecret.grantWrite(shopifyOAuthCallBackFunction);

    const shopifyOAuthCallBackResource =
      gpcReturnsResource.addResource(oathCallBackPath);
    shopifyOAuthCallBackResource.addMethod(
      "GET",
      new apigw.LambdaIntegration(shopifyOAuthCallBackFunction)
    );

    /**
     * Install Shopify App Endpoint Resources
     */

    //FIXME this should use the DNS changes and rely on authDomainName when we can
    this.apiHostName = `${shopifyInstallApi.restApiId}.execute-api.${this.region}.${this.urlSuffix}`;
    this.redirectUri = `https://${this.apiHostName}/prod/gpc-returns/${oathCallBackPath}`;

    const installShopifyFunction = new nodeJsLambda.NodejsFunction(
      this,
      "InstallShopifyFunction",
      {
        runtime: lambda.Runtime.NODEJS_18_X,
        entry: "./lambda/installShopifyApp.ts",
        environment: {
          SHOPIFY_CLIENT_CREDENTIALS_SECRET_NAME:
            shopifyClientCredentials.secretName,
          REDIRECT_URI: this.redirectUri,
          HOST_NAME: this.apiHostName,
        },
        ...lambdaDefaults,
      }
    );
    shopifyClientCredentials.grantRead(installShopifyFunction);

    const shopifyInstallResource = gpcReturnsResource.addResource("install");
    shopifyInstallResource.addMethod(
      "GET",
      new apigw.LambdaIntegration(installShopifyFunction)
    );
  }
}
