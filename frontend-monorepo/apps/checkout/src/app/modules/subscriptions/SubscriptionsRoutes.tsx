import { Route, Routes } from 'react-router-dom';
import Subscription from './pages';

const SubscriptionsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/:id" element={<Subscription />}></Route>
      </Route>
    </Routes>
  );
};
export default SubscriptionsRoutes;
