import { FC, lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { WithChildren } from '../../core/models';
import Loading from '@checkout/core/components/loading';

const PrivateRoutes = () => {
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'));
  const DonationRoutes = lazy(
    () => import('../modules/donation/DonationRoutes')
  );
  const SubscriptionRoutes = lazy(
    () => import('../modules/subscription/SubscriptionRoutes')
  );
  const PaymentRoutes = lazy(() => import('../modules/payment/PaymentRoutes'));

  return (
    <Routes>
      <Route>
        {/* Pages */}

        <Route
          path="invoice/*"
          element={
            <SuspensedView>
              <InvoiceRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="donation/*"
          element={
            <SuspensedView>
              <DonationRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="subscription/*"
          element={
            <SuspensedView>
              <SubscriptionRoutes />
            </SuspensedView>
          }
        />
        <Route
          path="payment/*"
          element={
            <SuspensedView>
              <PaymentRoutes />
            </SuspensedView>
          }
        />
        {/* Page Not Found */}
        <Route path="*" element={<Navigate to="/error/404" />} />
      </Route>
    </Routes>
  );
};

const SuspensedView: FC<WithChildren> = ({ children }) => {
  return <Suspense fallback={<Loading open={true} />}>{children}</Suspense>;
};

export { PrivateRoutes };

