import {FC, lazy, Suspense} from 'react';
import {Navigate, Route, Routes} from 'react-router-dom';
import {WithChildren} from '../../core/models';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import Loading from '@merchant/core/components/Loading';

function PrivateRoutes () {
  const WalletRoutes = lazy(() => import('../modules/wallet/WalletRoutes'));
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'));
  const AccountRoutes = lazy(() => import('../modules/account/AccountRoutes'));
  const TestRoutes = lazy(() => import('../modules/test/TestRoutes'));
  const AffiliateRoute = lazy(
    () => import('../modules/affiliate/AffiliateRoute')
  );
  const TransactionRoute = lazy(
    () => import('../modules/transactions/TransactionRoutes')
  );
  const SettingsRoutes = lazy(
    () => import('../modules/settings/SettingsRoutes')
  );
  const AnalyticsRoutes = lazy(
    () => import('../modules/analytics/AnalyticsRoutes')
  );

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
          path="analytics/*"
          element={
            <SuspensedView>
              <AnalyticsRoutes />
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
          path="transactions/*"
          element={
            <SuspensedView>
              <TransactionRoute />
            </SuspensedView>
          }
        />
        <Route
          path="affiliate/*"
          element={
            <SuspensedView>
              <AffiliateRoute />
            </SuspensedView>
          }
        />
        <Route
          path="settings/*"
          element={
            <SuspensedView>
              <SettingsRoutes />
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

const SuspensedView: FC<WithChildren> = ({ children }) => (
  <Suspense>{children}</Suspense>
);

export { PrivateRoutes };
