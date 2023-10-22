import {Route, Routes} from 'react-router-dom'
import Transactions from '@support/src/app/modules/transactions/pages/components/Transactions';
import TransactionContainer from '@support/src/app/modules/transactions/pages';
import Details from '@support/src/app/modules/transactions/pages/components/Details';

const TransactionsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<TransactionContainer/>}>
          <Route path='/' element={<Transactions/>}/>
          <Route path='/details' element={<Details/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default TransactionsRoutes
