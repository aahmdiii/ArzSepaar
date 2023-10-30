import {Route, Routes} from 'react-router-dom'

const WalletRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path='/' element={<>hello</>}>
        </Route>
      </Route>
    </Routes>
  )
}
export default WalletRoutes
