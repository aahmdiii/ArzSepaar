import { FC } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import App from '../App';
import Dashboard from '@support/app/modules/dashboard/pages';
import {ProfileProvider} from '@support/core/context/ProfileProvider';
import {AuthError, ErrorsPage} from '@new-arzsepaar/theme-ui';
import Error403 from '@support/core/components/error/Error403';

const AppRoutes: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="auth/error/*" element={<AuthError auth={import.meta.env.VITE_AUTH}/>}/>
        <Route element={<ProfileProvider/>}>
          <Route element={<App />}>
            <Route path="error/*" element={<ErrorsPage/>}/>
            <Route path="/" element={<Dashboard />} />
            <Route path="/error/permission" element={<Error403/>} />
            <Route path="/*" element={<PrivateRoutes />} />
            <Route index element={<Dashboard />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export { AppRoutes };
