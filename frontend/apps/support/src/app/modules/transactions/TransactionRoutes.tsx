import { Navigate, Route, Routes } from 'react-router-dom';
import TransactionContainer from './page/components/TransactionContainer';
import Conversion from '@support/app/modules/transactions/page/components/conversion';
import Withdrawal from '@support/app/modules/transactions/page/components/withdrawal';
import Payments from './page/components/payments';
import DetailsConversion from '@support/app/modules/transactions/page/components/conversion/components/DetailsConversion';
import DetailsWithdrawal from '@support/app/modules/transactions/page/components/withdrawal/components/DetailsWithdrawal';
import DetailsPayment from '@support/app/modules/transactions/page/components/payments/components/DetailsPayment';
import MainContainer from '@support/app/modules/transactions/page';

const TransactionsRoutes = () => {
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
          <Route element={<TransactionContainer />}>
            <Route path="/conversions" element={<Conversion />} />
            <Route path="/withdrawals" element={<Withdrawal />} />
            <Route path="/payments" element={<Payments />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
};
export default TransactionsRoutes;
