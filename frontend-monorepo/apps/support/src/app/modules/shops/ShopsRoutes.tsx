import {Route, Routes} from 'react-router-dom'
import Details from '../shops/pages/details';
import ShopContainer from './pages';
import Shops from '../shops/pages/shops';
import APIKeys from '../shops/pages/api-keys';
import Wallets from '../shops/pages/wallets';
import Ips from '../shops/pages/ips';
import CreateWallet from '../shops/pages/wallets/component/CreateWallet';
import CreateIp from '../shops/pages/ips/component/CreateIp';

const ShopsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<ShopContainer/>}>
          <Route path="/" element={<Shops/>}/>
          <Route path="/details/:shopId" element={<Details/>}/>
          <Route path="/api-keys/:apiKeyId" element={<APIKeys/>}/>
          <Route path="/wallets/:walletId" element={<Wallets/>}/>
          <Route path="/wallets/:walletId/create-wallet" element={<CreateWallet/>}/>
          <Route path="/ips/:ipId" element={<Ips/>}/>
          <Route path="/ips/:ipId/create-ip" element={<CreateIp/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default ShopsRoutes
