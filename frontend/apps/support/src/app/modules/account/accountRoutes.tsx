import {Route, Routes} from 'react-router-dom';
import Account from '@support/app/modules/account/page';

const AccountRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Account/>}/>
    </Routes>
  );
};
export default AccountRoutes;
