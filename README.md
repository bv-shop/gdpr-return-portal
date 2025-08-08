# GPC Customer Self Service Portal

This is the self service portal for GPC customers. It utilizes shopify app-proxy to render a react self service portal which provides features like return and cancellation of orders.

## Architecture

The following diagram is an example high level overview of the solution architecture utilising the Shopify-Proxy. This implementation creates a simple proxy to [index.html](./apps/shopify-proxy/index.html) in an S3 bucket. For environments which run headless the equivalent proxy functionality can be achieved by using a non-default CloudFront S3 Origin such as mapping
`/service-portal => S3://gpc-customer-service-portal-QWA1234`

![Architecture Diagram](./docs/arch.png)

Additional to this the stack provides an OAuth mechanism using API-Gateway to install the app within the shop.

## Getting Started

Environment variables:

| Variable           | Development Environment              | Description           |
|--------------------|--------------------------------------|-----------------------|
| GPC_SHOPIFY_DOMAIN | 4wd-24-7-store-dev.myshopify.com     | Shopify API           |
| GPC_DOMAIN_NAME    | 4x4.returns.ui-gpc.app               | App Deployment Domain | 
| GPC_CERT_ARN       | 220cd91c-7605-4fa5-8841-8dafe47adc36 | Cert ARN in us-east-1 |

## Authentication

This app is designed to run on headless shopify using shopify plus multipass authentication.

```mermaid
sequenceDiagram

    Shopfront->>IFRAME: CustID & StoreURL
    IFRAME->>AppSync: FetchToken
    AppSync->>ShopifyAPI: Check User
    ShopifyAPI->>AppSync: User Info
    AppSync->>IFRAME: Returns token

    IFRAME->>AppSync: Fetch Orders    
    AppSync->>ShopifyAPI: Fetch Orders 
    ShopifyAPI->>AppSync: Order Info
    AppSync->>AftershipAPI: Fetch tracking 
    AftershipAPI->>AppSync: Tracking Info
    AppSync->>IFRAME: Returns detailed orders
```

## Multipass SSO workflow
The following information is taken from the SSO discussion and is the intended SSO process for the iframe-application.

```mermaid
sequenceDiagram

    User->>UC/UI APP: Gets to login page
    UC/UI APP->>Shopify Storefront API: Logs in with User/Pass
    Shopify Storefront API->>UC/UI APP: Customer access token
    UC/UI APP->>UC/UI APP: If user login succeeded<br/>creates multipass token based<br/> on user info with return_to address
    UC/UI APP->>Shopify UI: Does SSO flow:<br/>checkout.shop-domain.com/account/login/multipass/[TOKEN]
    Shopify UI->>UC/UI APP: Redirects back to return_to url
    UC/UI APP->>User: User session
```


## Schema of AppSync

The AppSync API provides all operations and mutations that are required but the customer to perform the return and cancel operations. This schema is found at:

- [Schema](./apps/appsync/lib/schema.graphql)
- [Additional API Documentation](./apps/appsync/README.md)

### Develop

To develop all apps and packages, run the following command:

```
cd gpc-returns-portal
pnpm run dev
```

### Build

To build all apps and packages, run the following command:

```
cd gpc-returns-portal
pnpm run build
```

### Deployment Behind CloudFront

The following CloudFront example is a possible solution for how the customer service portal could be incorporated into a serverless solution:

````nodejs
const cloudfrontDistribution = new cloudfront.Distribution(this, 'CloudFrontDistribution', {
    certificate: certificate,
    domainNames: [ domainName ],
    defaultRootObject: 'index.html',
    defaultBehavior: {
    origin: new origins.S3Origin(assetsBucket, { originAccessIdentity: cloudfrontOriginAccessIdentity }),
    viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
    responseHeadersPolicy: responseHeaderPolicy,
    functionAssociations: [{
        function: cfFunction,
        eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
    }],
    },
    additionalBehaviors: {
        '/customer-portal/': {
            origin: new origins.S3Origin('[gpc-returns-portal-deployment-bucket]')
        }
    }
});
````

### Setting up shopify app
Follow this seciton to integrate GPC Returns AppSync with Shopify API.


1. After deploy the GPC Returns AppSync stack, go to [Shopify Partner](https://partners.shopify.com/organizations) and create a new app (or use an existing app).
2. After creating the app, on Overview page, copy the `Client ID` and `Client secret` under **Client credentials** section. 
3. Update those copied value to their respective fields under `ShopifyClientCredentials` secret in AWS Secrets Manager.
4. On **App setup**, under **URLs**, update the `App URL` to the URL of the deployed Install function, which can be found as `ShopifyInstallUrl` in CloudFormation outputs.
5. On **App setup**, under **URLs**, update the `Allowed redirection URL(s)` to the URL of the deployed OAuth function, which can be found as `ShopifyCallbackUrl` in CloudFormation outputs.
6. On **App setup**, under **Orders** section, allow app to read store Order by click `Request access` button and fill in the form. (This process can take sometime to be approved by Shopify)
6. Once the above step is approved, on the Shopify partner app page, choose distrubution as **Single-merchant install link**.
7. Use the link to install the app to the shop. You will asked to provide the app with neccessary permissions.