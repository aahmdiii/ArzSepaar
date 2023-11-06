import {Route, Routes} from 'react-router-dom'
import Details from '../shops/pages/details';
import ShopContainer from './pages';
import Shops from '../shops/pages/shops';
import APIKeys from '../shops/pages/api-keys';
import Wallets from '../wallets/pages';
import Ips from '../ips/pages';
import CreateWallet from '../shops/pages/create-wallet';
import CreateIp from '../shops/pages/create-ip';

const ShopsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<ShopContainer/>}>
          <Route path="/" element={<Shops/>}/>
          <Route path="/details/:shopId" element={<Details/>}/>
          <Route path="/api-keys/:apiKeyId" element={<APIKeys/>}/>
          <Route path="/wallets/:walletId" element={<Wallets/>}/>
          <Route path="/create-wallet/:createWalletId/" element={<CreateWallet/>}/>
          <Route path="/ips/:ipId" element={<Ips/>}/>
          <Route path="/create-ips/:ipCreateId/" element={<CreateIp/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default ShopsRoutes
