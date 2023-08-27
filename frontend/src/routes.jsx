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
import InvoicesTools from './pages/InvoiceTools';
import TransactionTable from './pages/Transaction';
import SelectedShop from './pages/SelectShop';
import Invoice from './pages/PaymentDetails';
import Payments from './pages/Invoice';
import HedgeFund from './pages/Settings/AutoConvert';
import Error403 from './components/Error/Error403';

export default function Router() {
  const routes = useRoutes([
    {
      path: '/',
      element: <DashboardLayout />,
      children: [
        { path: '/', element: <Navigate to="/start/" replace /> },
        { path: 'wallet/', element: <WalletPage /> },
        { path: '404/', element: <PageNotFound messageError="Pagee not found." /> },
        { path: 'account/', element: <PanelContentAccount /> },
        { path: 'analytics/', element: <Analytics /> },
        { path: 'invoices-tools/', element: <InvoicesTools /> },
        { path: 'transactions/', element: <TransactionTable /> },
        { path: 'setting/', element: <PanelContentSettings /> },
        { path: 'start/', element: <Start /> },
        { path: 'affiliate/', element: <Affiliate /> },
        { path: 'hedge_fund/', element: <HedgeFund /> },
        { path: '*', element: <Navigate to="/404" replace /> },
      ],
    },
    {
      path: 'pay',
      element: <SelectedShop />,
    },
    {
      path: 'invoice/:id',
      element: <Invoice />,
    },
    {
      path: 'payments/:id',
      element: <Payments />,
    },
    {
      path: '403',
      element: <Error403 />,
    },
  ]);
  return routes;
}
