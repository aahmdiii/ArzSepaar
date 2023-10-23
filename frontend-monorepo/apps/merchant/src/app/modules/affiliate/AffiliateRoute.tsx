import {Navigate, Route, Routes} from 'react-router-dom';
import Dashboard from '@merchant/src/app/modules/affiliate/pages/dashboard';
import Income from '@merchant/src/app/modules/affiliate/pages/dashboard/income';
import ReferralTable from '@merchant/src/app/modules/affiliate/pages/dashboard/components/ReferallTable';
import Affiliate from '@merchant/src/app/modules/affiliate/pages';
import ReferralLink from '@merchant/src/app/modules/affiliate/pages/referral-link';
import WithdrawalHistory from '@merchant/src/app/modules/affiliate/pages/dashboard/withdrawal-history';
import WithdrawalReferral from '@merchant/src/app/modules/affiliate/pages/dashboard/withdrawal';


const AffiliateRoute = () => {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/affiliate/dashboard/income'/>} />
      <Route path='/dashboard/' element={<Navigate to='/affiliate/dashboard/income'/>} />
      <Route path='withdrawal' element={<WithdrawalReferral/>} />
      <Route path='/' element={<Affiliate/>}>
        <Route path='dashboard' element={<Dashboard />}>
          <Route index path='income' element={<Income />} />
          <Route path='referral' element={<ReferralTable />} />
          <Route path='withdrawal-history' element={<WithdrawalHistory />} />
        </Route>
        <Route path="/referral-links" element={<ReferralLink/>} />
      </Route>
    </Routes>
  )
}


export default AffiliateRoute;
