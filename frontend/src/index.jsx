import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Panel from './pages/Panel';
import PaymentDetails from './pages/PaymentDetails';
import Invoice from './pages/Invoice';
import SelectShop from './pages/SelectShop';
import NotFound from './pages/NotFound';
import PanelContent from './pages/Panel/PanelContent';
import PanelContentSettings from './pages/Panel/PanelContent/PanelContentSettings';
import PanelContentAccount from './pages/Panel/PanelContent/PanelContentAccount';
import Support from './pages/Support';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route exact path="panel" element={<Panel />}>
          <Route path="statistics" element={<PanelContent />} />
          <Route path="settings" element={<PanelContentSettings />} />
          <Route path="account" element={<PanelContentAccount />} />
        </Route>
        <Route exact path="/payment" element={<PaymentDetails />} />
        <Route exact path="/invoice" element={<Invoice />} />
        <Route exact path="/pay" element={<SelectShop />} />
        <Route exact path="/support" element={<Support />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  </React.StrictMode>,
);
