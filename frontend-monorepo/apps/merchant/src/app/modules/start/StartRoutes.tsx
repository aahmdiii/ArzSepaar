import {Navigate, Route, Routes} from 'react-router-dom';
import MasterStart from '@merchant/app/modules/start/pages/master';

const StartRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<MasterStart />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  );
};
export default StartRoutes;
