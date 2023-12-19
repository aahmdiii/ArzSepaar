import {Navigate, Route, Routes} from 'react-router-dom';
import Transactions from '@merchant/app/modules/transactions/pages';
import Payments from '@merchant/app/modules/transactions/pages/payments';
import Conversions from '@merchant/app/modules/transactions/pages/conversions';
import Withdrawals from '@merchant/app/modules/transactions/pages/withdrawals';

const TransactionRoutes = () => {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/transactions/payments'/>} />
      <Route path='/'  element={<Transactions/>}>
        <Route path='payments' element={<Payments />} />
        <Route path='conversions' element={<Conversions />} />
        <Route path='withdrawals' element={<Withdrawals />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  )
}

export default TransactionRoutes;
