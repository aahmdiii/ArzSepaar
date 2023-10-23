import {Navigate, Route, Routes} from 'react-router-dom'
import RequestContainer from '@support/src/app/modules/requests/page';
import Conversion from 'apps/support/src/app/modules/requests/page/components/conversion';
import Withdrawal from '@support/src/app/modules/requests/page/components/withdrawal';

const RequestRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/requests/conversions" />}
      />
      <Route>
        <Route element={<RequestContainer/>}>
          <Route path='/conversions' element={<Conversion/>}/>
          <Route path='/withdrawals' element={<Withdrawal/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default RequestRoutes
