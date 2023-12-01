import { Route, Routes } from 'react-router-dom';
import MasterStart from '@merchant/app/modules/start/pages/master';

const StartRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<MasterStart />} />
      </Route>
    </Routes>
  );
};
export default StartRoutes;
