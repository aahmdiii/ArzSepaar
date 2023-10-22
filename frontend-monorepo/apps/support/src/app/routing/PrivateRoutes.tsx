import {FC, lazy, Suspense} from 'react'
import {Route, Routes, Navigate} from 'react-router-dom'
import {WithChildren} from '../../core/models';
import Box from '@mui/material/Box';

const PrivateRoutes = () => {
  const WalletRoutes = lazy(() => import('@support/src/app/modules/currensies/CurrenciesRoutes'));
  const ShopsRoutes = lazy(() => import('../modules/shops/ShopsRoutes'));
  const TransactionsRoutes = lazy(() => import('../modules/transactions/TransactionsRoutes'));
  const SessionsRoutes = lazy(() => import('../modules/sessions/SessionRoutes'));
  const CurrenciesRoutes = lazy(() => import('../modules/currensies/CurrenciesRoutes'));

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
        <Route path='transactions/*' element={
          <SuspensedView>
            <TransactionsRoutes/>
          </SuspensedView>
        }/>
        <Route path='sessions/*' element={
          <SuspensedView>
            <SessionsRoutes/>
          </SuspensedView>
        }/>
        <Route path='currencies/*' element={
          <SuspensedView>
            <CurrenciesRoutes/>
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
