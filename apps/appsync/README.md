# CDK AppSync API for GPC Customer Service Portal

The following AppSync API provides a stateless interface for the Customer Service Portal to allow it to access Jungle, Aftership and Shopify API's. Once deployed the queries can be explored from the AWS console. The API is GraphQL and contains the following Queries and Mutations

## Queries

The following queries are read methods for one or more underlying Shopify records.

## customer(id: ID!, store: String!): Customer
This call provides read access to the customer record and optionally order data. An example is provided below:
```graphql
query MyQuery {
  customer(id: "123414124", store: "1234134") {
    email
    firstName
    id
    lastName
    orders {
      fulfillments
      items
      totalTax
      totalDiscounts
      total
      subTotal
      shippingTotal
      shippingAddress
      paymentDetails
    }
  }
}
```

### order(id: ID!, cid: ID!, store: String!): Order
This call provides read access to the order record. An example is provided below:
```graphql
query MyQuery {
  order(id: "1234234234", store: "12342343", cid: "12342341234") {
    fulfillments {
      trackingUrl
      trackingNumber
      shipmentStatus
      trackingEvents
      items
      id
      courierName
    }
    name
    items {
      title
      quantity
      price
      currency
      id
    }
  }
}
```

###  orders(cid: ID!, store: String!): [Order]
This call provides read access to the customers orders. An example is provided below:
```graphql
query MyQuery {
  orders(cid: "123423412342", store: "12341341234123") {
    createdAt
    fulfillments {
      courierName
      id
      items {
        currency
        id
        infoMessages
        preshippingEvents {
          createdAt
          message
          location
        }
        price
        quantity
        title
      }
      shipmentStatus
      trackingEvents {
        message
        location
        createdAt
      }
    }
  }
}
```


