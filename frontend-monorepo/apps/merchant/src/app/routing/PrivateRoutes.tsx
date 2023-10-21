import { FC, lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import { WithChildren } from '../../core/models';

function PrivateRoutes () {
  const WalletRoutes = lazy(() => import('../modules/wallet/WalletRoutes'));
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'))
  const AccountRoutes = lazy(() => import('../modules/account/AccountRoutes'))
  const TestRoutes = lazy(() => import('../modules/test/TestRoutes'))
  return (
    <Routes>
      <Route>
        {/* Redirect to Dashboard after success chat/registartion */}
        {/* Pages */}
        <Route
          path="wallet/*"
          element={
            <SuspensedView>
              <WalletRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="invoice-tools/*"
          element={
            <SuspensedView>
              <InvoiceRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="account/*"
          element={
            <SuspensedView>
              <AccountRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="test/*"
          element={
            <SuspensedView>
              <TestRoutes />
            </SuspensedView>
          }
        />
        {/* <Route path='dashboard' element={<DashboardWrapper />} />*/}
        {/* Page Not Found */}
        <Route path="*" element={<Navigate to="/error/404" />} />
      </Route>
    </Routes>
  );
}

function Loading () {
  return <Box>loading....</Box>;
}

const SuspensedView: FC<WithChildren> = ({ children }) => (
  <Suspense fallback={<Loading />}>{children}</Suspense>
);

export { PrivateRoutes };
