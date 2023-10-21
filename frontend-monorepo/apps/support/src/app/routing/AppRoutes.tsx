import { FC } from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import { ErrorsPage } from '../modules/errors/ErrorsPage';
import App from '../App';
import Users from '@support/src/app/modules/users/pages';

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="error/*" element={<ErrorsPage />} />
          <Route path="/" element={<Users />} />
          <Route path="/*" element={<PrivateRoutes />} />
          <Route index element={<Users />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export { AppRoutes };
