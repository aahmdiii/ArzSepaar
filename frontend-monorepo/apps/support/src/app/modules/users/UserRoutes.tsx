import {Route, Routes} from 'react-router-dom';
import Users from './pages';
import Details from '../users/pages/details';

const UserRoutes = () => {
  return (
    <Routes>
      <Route path="/">
        <Route path="/users" element={<Users/>}/>
        <Route path="/details/:userId" element={<Details/>}/>
      </Route>
    </Routes>
  );
};
export default UserRoutes;
