import { Route, Routes } from 'react-router-dom';
import Start from '@merchant/src/app/modules/start/pages';

const StartRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Start />}></Route>
      </Route>
    </Routes>
  );
};
export default StartRoutes;
