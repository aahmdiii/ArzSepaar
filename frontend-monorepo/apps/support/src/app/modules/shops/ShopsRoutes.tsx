import {Route, Routes} from 'react-router-dom'
import Details from '@support/src/app/modules/shops/pages/details';
import ShopContainer from '@support/src/app/modules/shops/pages';
import Shops from '@support/src/app/modules/shops/pages/shops';
import APIKeys from 'apps/support/src/app/modules/shops/pages/api-keys';
import Wallets from 'apps/support/src/app/modules/shops/pages/wallets';
import Ips from '@support/src/app/modules/shops/pages/ips';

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
