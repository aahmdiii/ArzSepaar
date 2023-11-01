import {Navigate, Route, Routes} from 'react-router-dom'
import RequestContainer from '../requests/page';
import Conversion from '../requests/page/components/conversion';
import Withdrawal from '../requests/page/components/withdrawal';
import Payments from './page/components/payments';

const RequestRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/requests/conversions"/>}
      />
      <Route>
        <Route element={<RequestContainer/>}>
          <Route path='/conversions' element={<Conversion/>}/>
          <Route path='/withdrawals' element={<Withdrawal/>}/>
          <Route path='/payments' element={<Payments/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default RequestRoutes
