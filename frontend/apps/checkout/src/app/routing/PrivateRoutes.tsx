import { FC, lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { WithChildren } from '../../core/models';
import LoadingPage from '@checkout/core/components/LoadingPage';
import { PauseProvider } from '@checkout/app/modules/payment/core/pauseContext';

const PrivateRoutes = () => {
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'));
  const DonationRoutes = lazy(
    () => import('../modules/donation/DonationRoutes')
  );

  const FiatRoutes = lazy(
    () => import('../modules/fiat/FiatRoutes')
  );
  const SubscriptionRoutes = lazy(
    () => import('../modules/subscription/SubscriptionRoutes')
  );
  const PaymentRoutes = lazy(() => import('../modules/payment/PaymentRoutes'));
  const PosRoutes = lazy(() => import('../modules/pos/PosRoutes'));

  return (
    <Routes>
      <Route>
        {/* Pages */}

        <Route
          path="invoice/*"
          element={
            <SuspenseView>
              <InvoiceRoutes />
            </SuspenseView>
          }
        />
        <Route
          path="donation/*"
          element={
            <SuspenseView>
              <DonationRoutes />
            </SuspenseView>
          }
        />
        <Route
          path="subscription/*"
          element={
            <SuspenseView>
              <SubscriptionRoutes />
            </SuspenseView>
          }
        />
        <Route
          path="pos/*"
          element={
            <SuspenseView>
              <PosRoutes />
            </SuspenseView>
          }
        />
        <Route
          path="payment/*"
          element={
            <SuspenseView>
              <PauseProvider>
                <PaymentRoutes />
              </PauseProvider>
            </SuspenseView>
          }
        />
        <Route
          path="fiat/*"
          element={
            <SuspenseView>
              <PauseProvider>
                <FiatRoutes />
              </PauseProvider>
            </SuspenseView>
          }
        />
        {/* Page Not Found */}
        <Route path="*" element={<Navigate to="/error/404" />} />
      </Route>
    </Routes>
  );
};

const SuspenseView: FC<WithChildren> = ({ children }) => {
  return <Suspense fallback={<LoadingPage open />}>{children}</Suspense>;
};

export { PrivateRoutes };
