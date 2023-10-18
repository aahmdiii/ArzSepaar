import { Route, Routes } from 'react-router-dom';
import Wallet from '@merchant/src/app/modules/wallet/pages';
import Withdrawal from '@merchant/src/app/modules/wallet/pages/Withdrawal';

const WalletRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Wallet />} />
        <Route path="/withdrawal" element={<Withdrawal />} />
      </Route>
    </Routes>
  );
};
export default WalletRoutes;
