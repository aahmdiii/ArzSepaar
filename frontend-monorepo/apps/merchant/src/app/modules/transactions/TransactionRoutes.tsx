import {Navigate, Route, Routes} from 'react-router-dom';
import Transactions from '@merchant/src/app/modules/transactions/pages';
import Payments from '@merchant/src/app/modules/transactions/pages/payments';
import Conversions from '@merchant/src/app/modules/transactions/pages/conversions';
import Withdrawals from '@merchant/src/app/modules/transactions/pages/withdrawals';

const TransactionRoutes = () => {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/transactions/payments'/>} />
      <Route path='/'  element={<Transactions/>}>
        <Route path='payments' element={<Payments />} />
        <Route path='conversions' element={<Conversions />} />
        <Route path='withdrawals' element={<Withdrawals />} />
      </Route>
    </Routes>
  )
}

export default TransactionRoutes;
