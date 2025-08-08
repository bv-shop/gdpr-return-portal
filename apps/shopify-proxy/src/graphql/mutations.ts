export const orderCancelMutation = /* GraphQL */ `
  mutation CancelOrderItems($input: OrderItemsCancelInput!) {
    orderItemsCancel(input: $input) {
      id
      items {
        currency
        id
        price
        quantity
        title
      }
    }
  }
`;


export const customerAccessTokenQuery = /* GraphQL */ `
mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
  customerAccessTokenCreate(input: $input) {
    customerAccessToken {
      accessToken
      expiresAt
    }
    customerUserErrors {
      code
      field
      message
    }
  }
}
`;

export const customerAccessTokenCreateMutation = /* GraphQL */ `
  mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
    customerAccessTokenCreate(input: $input) {
      customerAccessToken {
        accessToken
        expiresAt
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;
