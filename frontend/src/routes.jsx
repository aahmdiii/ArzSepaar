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
        { path: 'setting', element: <PanelContentSettings /> },
        { path: 'start', element: <Start /> },
        { path: 'affiliate', element: <Affiliate /> },
        { path: '*', element: <Navigate to="/404" replace /> },
      ],
    },
  ]);
  return routes;
}
