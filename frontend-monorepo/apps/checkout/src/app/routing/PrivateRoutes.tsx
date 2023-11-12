
import { FC, lazy, Suspense, useContext } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { WithChildren } from '../../core/models';
import Box from '@mui/material/Box';
import Loading from '@checkout/core/components/loading';
import { LoadingContext } from '@checkout/core/context/Loading';

const PrivateRoutes = () => {
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'));
  const PaymentRoutes = lazy(() => import('../modules/payment/PaymentRoutes'));

  return (
    <Routes>
      <Route>
        {/* Redirect to Dashboard after success chat/registartion */}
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
          path="payment/*"
          element={
            <SuspensedView>
              <PaymentRoutes />
            </SuspensedView>
          }
        />
        {/* <Route path='dashboard' element={<DashboardWrapper />} />*/}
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

