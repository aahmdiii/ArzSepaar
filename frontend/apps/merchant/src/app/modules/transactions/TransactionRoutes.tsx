import {Navigate, Route, Routes} from 'react-router-dom';
import Transactions from '@merchant/app/modules/transactions/pages';
import Payments from '@merchant/app/modules/transactions/pages/payments';
import Conversions from '@merchant/app/modules/transactions/pages/conversions';
import Withdrawals from '@merchant/app/modules/transactions/pages/withdrawals';
import Fiat from '@merchant/app/modules/transactions/pages/fiat';
import CreateFiat from '@merchant/app/modules/transactions/pages/create-fiat';

const TransactionRoutes = () => {
  return (
    <Routes>
      <Route path='/'  element={<Transactions/>}>
        <Route path='' element={<Payments />} />
        <Route path='conversions' element={<Conversions />} />
        <Route path='withdrawals' element={<Withdrawals />} />
        <Route path="fiat" element={<Fiat />} />
      </Route>
      <Route path='/'>
        <Route path="fiat/create" element={<CreateFiat />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  )
}

export default TransactionRoutes;
