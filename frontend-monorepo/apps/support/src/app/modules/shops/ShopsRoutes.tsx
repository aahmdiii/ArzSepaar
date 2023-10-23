import {Route, Routes} from 'react-router-dom'
import Details from '../shops/pages/details';
import ShopContainer from './pages';
import Shops from '../shops/pages/shops';
import APIKeys from '../shops/pages/api-keys';
import Wallets from '../shops/pages/wallets';
import Ips from '../shops/pages/ips';

const ShopsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<ShopContainer/>}>
          <Route path="/" element={<Shops />} />
          <Route path="/details" element={<Details />} />
          <Route path="/api-keys" element={<APIKeys />} />
          <Route path="/wallets" element={<Wallets />} />
          <Route path="/ips" element={<Ips />} />
        </Route>
      </Route>
    </Routes>
  )
}
export default ShopsRoutes
