import {Navigate, Route, Routes} from 'react-router-dom';
import Dashboard from '@merchant/app/modules/affiliate/pages/dashboard';
import Income from '@merchant/app/modules/affiliate/pages/dashboard/income';
import ReferralTable from '@merchant/app/modules/affiliate/pages/dashboard/components/ReferallTable';
import Affiliate from '@merchant/app/modules/affiliate/pages';
import ReferralLink from '@merchant/app/modules/affiliate/pages/referral-link';
import WithdrawalHistory from '@merchant/app/modules/affiliate/pages/dashboard/withdrawal-history';
import WithdrawalReferral from '@merchant/app/modules/affiliate/pages/dashboard/withdrawal';
import Start from '@merchant/app/modules/affiliate/pages/start';


const AffiliateRoute = () => {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/affiliate/start'/>} />
      <Route path='/dashboard/' element={<Navigate to='/affiliate/dashboard/income'/>} />
      <Route path='withdrawal' element={<WithdrawalReferral/>} />
      <Route path='/' element={<Affiliate/>}>
        <Route path='dashboard' element={<Dashboard />}>
          <Route index path='income' element={<Income />} />
          <Route path='referral' element={<ReferralTable />} />
          <Route path='withdrawal-history' element={<WithdrawalHistory />} />
        </Route>
        <Route path="/referral-links" element={<ReferralLink/>} />
        <Route path="/start" element={<Start />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  )
}


export default AffiliateRoute;
