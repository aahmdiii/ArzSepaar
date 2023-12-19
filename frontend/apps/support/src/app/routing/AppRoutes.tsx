import { FC } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import ErrorsPage from '../modules/errors/ErrorsPage';
import App from '../App';
import Dashboard from '@support/app/modules/dashboard/pages';

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="error/*" element={<ErrorsPage />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/*" element={<PrivateRoutes />} />
          <Route index element={<Dashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export { AppRoutes };
