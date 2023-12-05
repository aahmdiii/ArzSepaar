import { Route, Routes, Navigate } from 'react-router-dom';
import Analytics from '@merchant/app/modules/analytics/pages';
import CurrencyStatistics from '@merchant/app/modules/analytics/pages/currency-statistics';
import PaymentStatistics from '@merchant/app/modules/analytics/pages/payment-statistics';

const AccountRoues = () => {

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/analytics/payment/line" />} />
      <Route path="/" element={<Analytics/>} >
        <Route index path="payment/:chartType" element={<PaymentStatistics />} />
        <Route path="currency" element={<CurrencyStatistics />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  );
};

export default AccountRoues;
