import "./index.css";

import React from "react";

import { Provider } from "jotai";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { API } from "@aws-amplify/api";

import App from "./App";
import { customerAccessTokenAtom } from "./authAtoms";
// import awsmobile from "./aws-exports";
import awsmobile from "./aws-exports";

API.configure(awsmobile);

console.log("Configuration =>", awsmobile);
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider>
      <BrowserRouter>
        <div className="gpc-returns-app">
          <App />
        </div>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
