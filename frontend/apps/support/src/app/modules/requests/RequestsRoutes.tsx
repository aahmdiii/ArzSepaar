import { Navigate, Route, Routes } from 'react-router-dom';
import RequestContainer from './page/components/RequestContainer';
import Conversion from '../requests/page/components/conversion';
import Withdrawal from '../requests/page/components/withdrawal';
import Payments from './page/components/payments';
import DetailsConversion from '../requests/page/components/conversion/components/DetailsConversion';
import DetailsWithdrawal from '../requests/page/components/withdrawal/components/DetailsWithdrawal';
import DetailsPayment from '../requests/page/components/payments/components/DetailsPayment';
import MainContainer from '../requests/page';

const RequestRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/transactions/conversions" />} />
      <Route>
        <Route element={<MainContainer />}>
          <Route
            path="/conversions/:conversionsId"
            element={<DetailsConversion />}
          />
          <Route
            path="/withdrawals/:withdrawalsId"
            element={<DetailsWithdrawal />}
          />
          <Route path="/payments/:paymentsId" element={<DetailsPayment />} />
          <Route element={<RequestContainer />}>
            <Route path="/conversions" element={<Conversion />} />
            <Route path="/withdrawals" element={<Withdrawal />} />
            <Route path="/payments" element={<Payments />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
};
export default RequestRoutes;
