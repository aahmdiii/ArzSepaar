import {Route, Routes} from 'react-router-dom'
import Sessions from '@support/src/app/modules/sessions/page';

const WalletRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path='/' element={
          <Sessions/>
        }>
        </Route>
      </Route>
    </Routes>
  )
}
export default WalletRoutes
