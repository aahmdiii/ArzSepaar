import { Route, Routes } from 'react-router-dom';
import Invoice from './pages';

const InvoiceRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/:id" element={<Invoice />}></Route>
      </Route>
    </Routes>
  );
};
export default InvoiceRoutes;
