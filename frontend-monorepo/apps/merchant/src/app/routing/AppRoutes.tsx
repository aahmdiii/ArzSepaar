import { FC } from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import { ErrorsPage } from '../modules/errors/ErrorsPage';
import App from '../App';
import Start from '../modules/start/pages';

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="error/*" element={<ErrorsPage />} />
          <Route path="/" element={<Start />} />
          <Route path="/*" element={<PrivateRoutes />} />
          <Route index element={<Start />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export { AppRoutes };
