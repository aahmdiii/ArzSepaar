import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PrivateRoutes } from './PrivateRoutes';
import ErrorsPage from '../modules/errors/ErrorsPage';
import App from '../App';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Loading from '@merchant/core/components/Loading';
import MasterStart from '@merchant/app/modules/start/pages/master';
import AuthError from '@merchant/app/modules/errors/AuthError';
import Faq from '@merchant/app/modules/faq/pages';

function AppRoutes () {
  const { currentShop } = useShopContext();
  if (currentShop === undefined) {
    return <Loading open={true} />;
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route path="auth/error/*" element={<AuthError />} />
        <Route element={<App />}>
          <Route path="error/*" element={<ErrorsPage />} />
          <Route path="/" element={<MasterStart />} />
          <Route path="/help" element={<Faq />} />
          <Route path="/*" element={<PrivateRoutes />} />
          <Route index element={<MasterStart />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
