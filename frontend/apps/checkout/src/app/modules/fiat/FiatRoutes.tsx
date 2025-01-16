import { Route, Routes } from 'react-router-dom';
import Fiat from './pages';

const FiatRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/:id" element={<Fiat />}></Route>
      </Route>
    </Routes>
  );
};
export default FiatRoutes;
