import { Route, Routes } from 'react-router-dom';
import Users from './pages';
import Details from '../users/pages/details';

const UserRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Users />}></Route>
      <Route path="/:userId" element={<Details />} />
    </Routes>
  );
};
export default UserRoutes;
