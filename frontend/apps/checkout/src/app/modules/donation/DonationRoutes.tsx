import { Route, Routes } from 'react-router-dom';
import Donation from './pages';

const DonationRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/:id" element={<Donation />}></Route>
      </Route>
    </Routes>
  );
};
export default DonationRoutes;
