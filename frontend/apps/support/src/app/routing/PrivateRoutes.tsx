import { FC, lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { WithChildren } from '../../core/models';

const PrivateRoutes = () => {
  const ShopsRoutes = lazy(() => import('../modules/shops/ShopsRoutes'));
  const BlockchainTransactionsRoutes = lazy(
    () => import('@support/app/modules/blockchain-transactions/BlockchainTransactionsRoutes')
  );
  const SessionsRoutes = lazy(
    () => import('../modules/sessions/SessionRoutes')
  );
  const CurrenciesRoutes = lazy(
    () => import('../modules/currencies/CurrenciesRoutes')
  );
  const TransactionsRoutes = lazy(
    () => import('@support/app/modules/transactions/TransactionRoutes')
  );
  const UserRoutes = lazy(() => import('../modules/users/UserRoutes'));
  const WalletRoutes = lazy(() => import('../modules/wallets/WalletRoutes'));
  const IpRoutes = lazy(() => import('../modules/ips/IpRoutes'));
  const DashboardRoutes = lazy(
    () => import('../modules/dashboard/DashboardRoutes')
  );
  const AccountRoutes = lazy(
    () => import('../modules/account/accountRoutes')
  );

  return (
    <Routes>
      <Route>
        <Route
          path="dashboard/*"
          element={
            <SuspensedView>
              <DashboardRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="users/*"
          element={
            <SuspensedView>
              <UserRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="shops/*"
          element={
            <SuspensedView>
              <ShopsRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="blockchain-transactions/*"
          element={
            <SuspensedView>
              <BlockchainTransactionsRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="sessions/*"
          element={
            <SuspensedView>
              <SessionsRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="currencies/*"
          element={
            <SuspensedView>
              <CurrenciesRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="transactions/*"
          element={
            <SuspensedView>
              <TransactionsRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="wallets/*"
          element={
            <SuspensedView>
              <WalletRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="ips/*"
          element={
            <SuspensedView>
              <IpRoutes />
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
        <Route path="*" element={<Navigate to="/error/404" />} />
      </Route>
    </Routes>
  );
};

const SuspensedView: FC<WithChildren> = ({ children }) => {
  return <Suspense>{children}</Suspense>;
};

export { PrivateRoutes };
