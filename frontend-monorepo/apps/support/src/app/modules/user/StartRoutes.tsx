import { Route, Routes } from 'react-router-dom';
import User from './pages';

const StartRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<User />}></Route>
      </Route>
    </Routes>
  );
};
export default StartRoutes;
