import React from 'react';
import { Navigate, useRoutes } from 'react-router-dom';
import DashboardLayout from './layout/DashboardLayout';
import WalletPage from './pages/Wallet/index';
import PageNotFound from './pages/NotFound/index';
import PanelContentSettings from './pages/Settings';
import Analytics from './pages/Analytics';
import PanelContentAccount from './pages/Account';
import Start from './pages/Start';
import Affiliate from './pages/Affiliate';
import TransactionTable from './pages/Transaction';
import InvoicesTools from './pages/InvoiceTools';
import TransactionTable from './pages/Transaction';
import SelectShop from './pages/SelectShop';
import PaymentDetails from './pages/PaymentDetails';
import Invoice from './pages/Invoice';

export default function Router() {
  const routes = useRoutes([
    {
      path: '/',
      element: <DashboardLayout />,
      children: [
        { path: '/', element: <Navigate to="/start" replace /> },
        { path: 'wallet', element: <WalletPage /> },
        { path: '404', element: <PageNotFound /> },
        { path: 'account', element: <PanelContentAccount /> },
        { path: 'analytics', element: <Analytics /> },
        { path: 'invoices_tools', element: <InvoicesTools /> },
        { path: 'transactions', element: <TransactionTable /> },
        { path: 'setting', element: <PanelContentSettings /> },
        { path: 'start', element: <Start /> },
        { path: 'affiliate', element: <Affiliate /> },
        { path: '*', element: <Navigate to="/404" replace /> },
      ],
    },
    {
      path: 'pay',
      element: <SelectShop />,
    },
    {
      path: 'payment',
      element: <PaymentDetails />,
    },
    {
      path: 'Invoice',
      element: <Invoice />,
    },
  ]);
  return routes;
}
