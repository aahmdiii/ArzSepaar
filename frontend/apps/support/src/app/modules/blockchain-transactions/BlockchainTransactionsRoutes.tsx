import {Route, Routes} from 'react-router-dom'
import Transactions from '@support/app/modules/blockchain-transactions/pages/components/Transactions';
import Details from '@support/app/modules/blockchain-transactions/pages/components/Details';
import BlockchainTransactionContainer from './pages';

const BlockchainTransactionsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<BlockchainTransactionContainer/>}>
          <Route path='/' element={<Transactions/>}/>
          <Route path='/:id' element={<Details/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default BlockchainTransactionsRoutes
