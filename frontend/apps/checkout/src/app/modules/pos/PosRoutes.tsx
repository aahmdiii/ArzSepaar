import { Route, Routes } from 'react-router-dom';
import Subscription from './pages';

const PosRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/:id" element={<Subscription />}></Route>
      </Route>
    </Routes>
  );
};
export default PosRoutes;
