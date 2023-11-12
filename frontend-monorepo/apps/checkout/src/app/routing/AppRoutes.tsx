import { FC } from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import { ErrorsPage } from '../modules/errors/ErrorsPage';
import App from '../App';
import Invoice from '@checkout/app/modules/invoice/pages';
import Payment from '@checkout/app/modules/payment/pages';

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="error/*" element={<ErrorsPage />} />
          <Route path="/*" element={<PrivateRoutes />} />
          <Route index element={<Payment />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
