import React from 'react';
import { Navigate, useRoutes } from 'react-router-dom';
import DashboardLayout from './layout/DashboardLayout';
import WalletPage from './pages/Panel/Wallet/index';
import PageNotFound from './pages/NotFound/index';
import PanelContentSettings from './pages/Panel/PanelContent/Settings';
import Analytics from './pages/Panel/Analytics';
import PanelContentAccount from './pages/Panel/PanelContent/Account';

export default function Router() {
  const routes = useRoutes([
    {
      path: '/',
      element: <DashboardLayout />,
      children: [
        { path: '/', element: <Navigate to="/wallet" replace /> },
        { path: 'wallet', element: <WalletPage /> },
        { path: '404', element: <PageNotFound /> },
        { path: 'account', element: <PanelContentAccount /> },
        { path: 'analytics', element: <Analytics /> },
        { path: 'setting', element: <PanelContentSettings /> },
        { path: '*', element: <Navigate to="/404" replace /> },
      ],
    },
  ]);
  return routes;
}
