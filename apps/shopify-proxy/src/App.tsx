import "virtual:fonts.css";
import "./App.scss";
import React, { Suspense, useEffect } from "react";
import { useAtom } from "jotai";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { customerAccessTokenAtom } from "./authAtoms";
import LoginForm from "./components/Login";
import OrderDetail from "./pages/OrderDetail";
import Orders from "./pages/Orders";
import ReturnCancel from "./pages/ReturnCancel";
import Spinner from "./components/Spinner";

export type AppProps = {
  customerAccessToken?: string;
};

function App({ customerAccessToken: catProps }: AppProps) {
  const [customerAccessToken, setCustomerAccessToken] = useAtom(
    customerAccessTokenAtom
  );

  const { hash } = useLocation();
    
  // loginAccessToken =  accessToken ? accessToken : sessionAccessToken;
  
  useEffect(() => {
    if (!catProps && !hash) {
      return;
    }

    if (catProps) {
      setCustomerAccessToken(catProps);
    } else {
      const loginAccessToken = hash.replace("#", "");
      setCustomerAccessToken(loginAccessToken);
    }
  }, []);
  
  if (!customerAccessToken) {
    return (
      <Routes>
        <Route path="/" element={<LoginForm />} />
      </Routes>
    );
  }

  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route index element={<Navigate to="/orders" replace />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        {/* <Route path="/download-invoice/:id" /> */}
        <Route path="/orders/:id/return-cancel" element={<ReturnCancel />} />
      </Routes>
    </Suspense>
  );
}

export default App;
