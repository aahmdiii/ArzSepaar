import {FC, lazy, Suspense} from 'react'
import {Route, Routes, Navigate} from 'react-router-dom'
import {WithChildren} from '../../core/models';
import Box from '@mui/material/Box';

const PrivateRoutes = () => {
  const WalletRoutes = lazy(() => import('../modules/wallet/WalletRoutes'))
  const ShopsRoutes = lazy(() => import('../modules/shops/ShopsRoutes'))
  return (
    <Routes>
      <Route>
        <Route path='wallet/*' element={
          <SuspensedView>
            <WalletRoutes/>
          </SuspensedView>
        }/>
        <Route path='shops/*' element={
          <SuspensedView>
            <ShopsRoutes/>
          </SuspensedView>
        }/>
        <Route path='*' element={<Navigate to='/error/404'/>}/>
      </Route>
    </Routes>
  )
}

const Loading = () => {
  return (
    <Box>loading....</Box>
  )
}

const SuspensedView: FC<WithChildren> = ({children}) => {
  return <Suspense fallback={<Loading/>}>{children}</Suspense>
}

export {PrivateRoutes}
