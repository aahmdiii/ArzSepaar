import { FC } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import ErrorsPage from '../modules/errors/ErrorsPage';
import App from '../App';

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="error/*" element={<ErrorsPage />} />
          <Route path="/*" element={<PrivateRoutes />} />
          {/* <Route index element={<ErrorsPage />} />*/}
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
