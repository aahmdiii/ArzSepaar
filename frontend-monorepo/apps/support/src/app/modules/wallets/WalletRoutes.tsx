import {Route, Routes} from 'react-router-dom';
import Wallets from './pages';

const WalletRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Wallets/>}/>
    </Routes>
  );
};
export default WalletRoutes;
