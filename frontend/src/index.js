import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

import reportWebVitals from "./reportWebVitals";
// import { BrowserRouter } from "react-router-dom";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import PaymentDetails from "./pages/PaymentDetails";
import Invoice from "./pages/Invoice";
import SelectShop from "./pages/SelectShop";
import NotFound from "./pages/NotFound";
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route exact path="/panel" element={<App />} />
        <Route exact path="/payment" element={<PaymentDetails />} />
        <Route exact path="/invoice" element={<Invoice />} />
        <Route exact path="/pay" element={<SelectShop />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  </React.StrictMode>
);

reportWebVitals(console.log);
