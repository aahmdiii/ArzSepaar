import {Route, Routes} from 'react-router-dom'
import Transactions from '../transactions/pages/components/Transactions';
import TransactionContainer from './pages';
import Details from '../transactions/pages/components/Details';

const TransactionsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<TransactionContainer/>}>
          <Route path='/' element={<Transactions/>}/>
          <Route path='/details/:id' element={<Details/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default TransactionsRoutes
