import { FC, lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { WithChildren } from '../../core/models';
import LoadingPage from '@embeds/core/components/LoadingPage';

const PrivateRoutes = () => {
  const DonationRoutes = lazy(
    () => import('../modules/donation/DonationRoutes')
  );

  return (
    <Routes>
      <Route>
        {/* Pages */}
        <Route
          path="donation/*"
          element={
            <SuspenseView>
              <DonationRoutes />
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
