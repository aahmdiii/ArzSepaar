import { Route, Routes } from 'react-router-dom';
import Dashboard from './pages';

const DashboardsRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<Dashboard />}></Route>
      </Route>
    </Routes>
  );
};
export default DashboardsRoutes;
