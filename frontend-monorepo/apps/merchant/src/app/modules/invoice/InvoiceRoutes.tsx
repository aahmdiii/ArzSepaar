import { Route, Routes } from 'react-router-dom';
import InvoiceTools from './pages';
import CreateInvoice from '@merchant/src/app/modules/invoice/pages/create-invoice';
import Donation from '@merchant/src/app/modules/invoice/pages/donation';
import Payments from '@merchant/src/app/modules/invoice/pages/payments';
import Subscriptions from '@merchant/src/app/modules/invoice/pages/subscribtion';
import InvoiceLink from '@merchant/src/app/modules/invoice/pages/invoice-link';

const InvoiceRoutes = ()=> {
  return (
    <Routes>
      <Route path="/" element={<CreateInvoice />}>
        <Route path="/" element={<InvoiceTools />} >
          <Route path="/invoice" element={<InvoiceLink />} />
          <Route path="/invoice/create-invoice" element={<Payments />} />
        </Route>
        <Route path="/invoice/donations" element={<Donation />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
      </Route>
    </Routes>
  );
}
export default InvoiceRoutes;
