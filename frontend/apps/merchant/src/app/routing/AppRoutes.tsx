import {BrowserRouter, Route, Routes} from 'react-router-dom';
import {PrivateRoutes} from './PrivateRoutes';
import App from '../App';
import MasterStart from '@merchant/app/modules/start/pages/master';
import Faq from '@merchant/app/modules/faq/pages';
import { ShopProvider, useShopContext } from '@merchant/core/context/ShopProvider';
import {AllShopProvider} from '@merchant/core/context/AllShopProvider';
import {AuthError, ErrorsPage} from '@new-zion/theme-ui'

function AppRoutes () {
  const { profile } = useShopContext();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="auth/error/*" element={<AuthError auth={import.meta.env.VITE_AUTH} profile={profile}/>}/>
        <Route element={<ShopProvider/>}>
          <Route element={<AllShopProvider/>}>
            <Route element={<App/>}>
              <Route path="error/*" element={<ErrorsPage/>}/>
              <Route path="/" element={<MasterStart/>}/>
              <Route path="/help" element={<Faq/>}/>
              <Route path="/*" element={<PrivateRoutes/>}/>
              <Route index element={<MasterStart/>}/>
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
