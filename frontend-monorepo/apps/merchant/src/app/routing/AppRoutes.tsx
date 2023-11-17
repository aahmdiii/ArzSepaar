import {BrowserRouter, Route, Routes} from 'react-router-dom';
import {PrivateRoutes} from './PrivateRoutes';
import ErrorsPage from '../modules/errors/ErrorsPage';
import App from '../App';
import Start from '../modules/start/pages';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import Loading from '@merchant/core/components/Loading';

function AppRoutes () {
  const { currentShop } = useShopContext();
  if (currentShop === undefined) {
    return <Loading open={true} />;
  }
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
}

export default AppRoutes;
