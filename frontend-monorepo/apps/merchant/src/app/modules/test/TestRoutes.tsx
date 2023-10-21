import { Route, Routes } from 'react-router-dom';
import Test from '@merchant/src/app/modules/test/index';

const TestRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Test />} />
      </Route>
    </Routes>
  );
};
export default TestRoutes;
