import { Route, Routes } from 'react-router-dom';
import Start from './pages';

const StartRoutes = ()=> {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Start />} />
      </Route>
    </Routes>
  );
}
export default StartRoutes;
