import { Route, Routes } from 'react-router-dom';
import InvoiceTools from './pages';

const InvoiceRoutes = ()=> {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<InvoiceTools />} />
      </Route>
    </Routes>
  );
}
export default InvoiceRoutes;
