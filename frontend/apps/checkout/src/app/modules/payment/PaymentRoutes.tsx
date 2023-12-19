import { Route, Routes } from 'react-router-dom';
import Payment from './pages';

const PaymentRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/:id" element={<Payment />}></Route>
      </Route>
    </Routes>
  );
};
export default PaymentRoutes;
