import { API, GraphQLResult, graphqlOperation } from "@aws-amplify/api";
import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { Order } from "gpc-shared-types";
import { atom } from "jotai";
import { useNavigate } from "react-router-dom"; // Import the useNavigate hook

import { customerAccessTokenCreateMutation, customerAccessTokenQuery } from "../graphql/mutations";
import { getCustomersOrder, GetCustomerDetails } from "../graphql/queries";
import awsmobile from "../aws-exports";
import "../App.css";
import { customerAccessTokenAtom } from "../authAtoms";
import lightFormat from "date-fns/esm/fp/lightFormat/index.js";
interface LoginFormState {
  email: string;
  password: string;
}
interface LoginFormProps {
  accessToken: any; // Change the type to match your actual accessToken type
}

// export const accessTokenAtom = atom<string | undefined>({
//   key: 'accessTokenAtom',
//   default: undefined,
// });


// Define your mutation query
// const customerAccessTokenCreateMutation = /* GraphQL */ `
//   mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
//     customerAccessTokenCreate(input: $input) {
//       customerAccessToken {
//         accessToken
//         expiresAt
//       }
//       customerUserErrors {
//         code
//         field
//         message
//       }
//     }
//   }
// `;
// const customerAccessTokenMutation = /* GraphQL */ `
//   mutation CreateCustomerAccessToken($email: String!, $password: String!) {
//     customerAccessTokenCreate(input: { email: $email, password: $password }) {
//       customerAccessToken {
//         accessToken
//       }
//       customerUserErrors {
//         message
//       }
//     }
//   }
// `;

// const LoginForm: React.FC<LoginFormProps> = ({ accessToken }) => {
const LoginForm: React.FC = () => {
  // const LoginForm: React.FC<LoginFormProps> = ({ accessToken }) => {
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate(); // Initialize the useNavigate hook
  // const [custAccessToken, setCustAccessToken] = useState({});
  // const [custAccessToken, setCustAccessToken] = useState<any>(accessToken);
  // const [custAccessToken, setCustAccessToken] = useAtom(accessTokenAtom);

  const [custAccessToken, setCustAccessToken] = useAtom(
    customerAccessTokenAtom
  );
  const handleLoginSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Reset previous errors
    setErrors({
      email: "",
      password: "",
    });

    // Check if the email is not blank
    if (email.trim() === "") {
      setErrors((prevErrors) => ({
        ...prevErrors,
        email: "Please enter your email",
      }));
    }

    // Check if the password is not blank
    if (password.trim() === "") {
      setErrors((prevErrors) => ({
        ...prevErrors,
        password: "Please enter your password",
      }));
    }

    // If both email and password are filled, proceed with form submission
    if (email.trim() !== "" && password.trim() !== "") {
      // console.log('Login form submitted');

      try {
        const input = {
          email: email,
          password: password,
          store: 'dev-4x4.sparesbox.com.au'  
        };
      
        // const response = (await API.graphql({
        //   query: customerAccessTokenQuery,
        //   variables: {
        //     input,
        //   },
        // })) as any;    
        const response = await API.graphql(graphqlOperation(customerAccessTokenCreateMutation, { input }));
        // const response = await API.graphql(graphqlOperation(customerAccessTokenQuery, { input }, 'AWS_LAMBDA', 'X-Shopify-Storefront-Access-Token:ffb2c40e1502c1982798ed8527d6c1a7'));
        // const data = await response;
        // console.log("Response Data =>", data);
    
        // if (response.data.customerAccessTokenCreate.customerAccessToken) {
        //   const accessToken =
        //     response.data.customerAccessTokenCreate.customerAccessToken.accessToken;
    
        //   // Handle the accessToken as needed
    
        // } else {
        //   console.error("GraphQL Errors =>", response.data.customerAccessTokenCreate.customerUserErrors);
        //   // Handle customerUserErrors
        // }
        
        console.log("Response Data =>", response);
        
      } catch (error) {
        console.error("GraphQL Error =>", error);
      }




      // try {
      //   const input = {
      //     email: email,
      //     password: password,
      //     // store: 'dev-4x4.sparesbox.com.au'
      //   };
      //   // Set the custom headers
      //   const headers = {
      //     "X-Shopify-Storefront-Access-Token": awsmobile.aws_appsync_apiKey,
      //   };
      //   // Make the GraphQL request using fetch and set the custom headers
      //   const url = `https://4wd-24-7-store-dev.myshopify.com/api/2022-04/graphql.json`;

      //   const response = await fetch(url, {
      //     method: "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //       ...headers,
      //     },
      //     body: JSON.stringify({
      //       query: customerAccessTokenQuery,
      //       variables: { input },
      //     }),
      //   });
      //   const data = await response.json();

      //   if (data && data.data && data.data.customerAccessTokenCreate) {
      //     const accessToken =
      //       data.data.customerAccessTokenCreate.customerAccessToken.accessToken;

      //     setCustAccessToken(accessToken);
      //     localStorage.setItem("accessToken", accessToken);
      //     navigate("/orders"); // Replace '/desired-page' with the path to the page you want to navigate to
      //   } else {
      //     // Handle login error
      //     console.error("Login Error =>", data.errors);
      //     // ...
      //   }
      // } catch (error) {
      //   console.error("GraphQL Error =>", error);
      // }
    }
  };

  const getCustomerDetails = async () => {
    try {
      const input = {
        customerAccessToken: custAccessToken,
      };

      // Set the custom headers
      const headers = {
        "X-Shopify-Storefront-Access-Token": awsmobile.aws_appsync_apiKey,
      };
      // Make the GraphQL request using fetch and set the custom headers
      const url = `https://4wd-24-7-store-dev.myshopify.com/api/2022-04/graphql.json`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          query: GetCustomerDetails,
          variables: input,
        }),
      });

      const data = await response.json();
      console.log("Customer Details Response =>", data);
      if (data != null) {
        getCustomerOrders();
      }
    } catch (error) {
      console.error("GraphQL Error =>", error);
    }
  };

  const getCustomerOrders = async () => {
    try {
      const input = {
        customerAccessToken: custAccessToken,
      };

      // Set the custom headers
      const headers = {
        "X-Shopify-Storefront-Access-Token": awsmobile.aws_appsync_apiKey,
      };
      // Make the GraphQL request using fetch and set the custom headers
      const url = `https://4wd-24-7-store-dev.myshopify.com/api/2022-04/graphql.json`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          query: getCustomersOrder,
          variables: input,
        }),
      });

      const data = await response.json();
      console.log("Customer Orders Response =>", data);
    } catch (error) {
      console.error("GraphQL Error =>", error);
    }
  };

  // useEffect(() => {
  //   if(custAccessToken) {
  //     // console.log('Access', custAccessToken);

  //     // getCustomerDetails(custAccessToken);
  //     getCustomerOrders()
  //   }
  // },[]);

  return (
    <div className="container">
      <div
        className="card"
        style={{ display: showRegisterForm ? "none" : "block" }}
      >
        <div className="login-card">
          <h1 className="login-card__logo">Innoflex Shopping-Test</h1>
        </div>
        <h2 className="login-header">Login in</h2>
        <form onSubmit={handleLoginSubmit}>
          <label htmlFor="username" className="input-label">
            Email
          </label>
          <input
            type="text"
            id="username"
            className={errors.email ? "input-error" : ""}
            placeholder="Enter your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && (
            <span className="error-message">{errors.email}</span>
          )}
          <label htmlFor="password" className="input-label">
            Password
          </label>
          <input
            type="password"
            id="password"
            className={errors.password ? "input-error" : ""}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && (
            <span className="error-message">{errors.password}</span>
          )}
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
