import { Route, Routes, Navigate } from 'react-router-dom';
import Account from '@merchant/app/modules/account/pages';
import General from '@merchant/app/modules/account/pages/general';
import Security from '@merchant/app/modules/account/pages/security';
import Shops from '@merchant/app/modules/account/pages/shops';

const AccountRoues = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/account/general" />}
      />
      <Route path="/" element={<Account />}>
        <Route index path="/general" element={<General />} />
        <Route path="/security" element={<Security />} />
        <Route path="/shops" element={<Shops />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  );
};

export default AccountRoues;
