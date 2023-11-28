import { FC, lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { WithChildren } from '../../core/models';

const PrivateRoutes = () => {
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'));
  const DonationRoutes = lazy(
    () => import('../modules/donation/DonationRoutes')
  );
  const SubscriptionsRoutes = lazy(
    () => import('../modules/subscriptions/SubscriptionsRoutes')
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
          path="subscriptions/*"
          element={
            <SuspenseView>
              <SubscriptionsRoutes />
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
              <PaymentRoutes />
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
  return <Suspense>{children}</Suspense>;
};

export { PrivateRoutes };
