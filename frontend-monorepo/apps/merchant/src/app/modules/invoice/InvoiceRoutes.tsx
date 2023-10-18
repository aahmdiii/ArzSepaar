import { Route, Routes } from 'react-router-dom';
import InvoiceTools from './pages';
import CreateInvoice from '@merchant/src/app/modules/invoice/pages/CreateInvoice';
import Donation from '@merchant/src/app/modules/invoice/pages/Donation';
import Payments from '@merchant/src/app/modules/invoice/pages/Payments';
import Subscriptions from '@merchant/src/app/modules/invoice/pages/Subscriptions';

const InvoiceRoutes = ()=> {
  return (
    <Routes>
      <Route path="/" element={<InvoiceTools />} />
      <Route element={<CreateInvoice />}>
        <Route path="/payment-link" element={<Payments />} />
        <Route path="/donations" element={<Donation />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
      </Route>
    </Routes>
  );
}
export default InvoiceRoutes;
