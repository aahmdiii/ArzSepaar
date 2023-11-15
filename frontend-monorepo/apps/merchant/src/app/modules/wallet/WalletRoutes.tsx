import {Route, Routes} from 'react-router-dom';
import Wallet from '@merchant/app/modules/wallet/pages';
import Withdrawal from '@merchant/app/modules/wallet/pages/Withdrawal';
import Convert from '@merchant/app/modules/wallet/pages/Convert';

const WalletRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Wallet/>}/>
        <Route path="/withdrawal" element={<Withdrawal/>}/>
        <Route path="/convert" element={<Convert/>}/>
      </Route>
    </Routes>
  );
};
export default WalletRoutes;
