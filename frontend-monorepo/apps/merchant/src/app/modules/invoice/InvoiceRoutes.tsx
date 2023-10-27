import {Navigate, Route, Routes} from 'react-router-dom';
import InvoiceTools from './pages';
import Donation from '@merchant/src/app/modules/invoice/pages/donation';
import Payments from '@merchant/src/app/modules/invoice/pages/payments';
import Subscriptions from '@merchant/src/app/modules/invoice/pages/subscribtion';
import InvoiceLink from '@merchant/src/app/modules/invoice/pages/invoice-link';
import PosTerminal from '@merchant/src/app/modules/invoice/pages/pos-terminal';
import MassPayouts from '@merchant/src/app/modules/invoice/pages/mass-payouts';
import NewSubscription from '@merchant/src/app/modules/invoice/pages/subscribtion/components/NewSubscription';
import NewMassPayouts from '@merchant/src/app/modules/invoice/pages/mass-payouts/core/components/NewMassPayouts';

const InvoiceRoutes = ()=> {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/invoice-tools/invoice" />}
      />
      <Route path="/" element={<InvoiceTools />}>
        <Route path="/invoice" element={<InvoiceLink />} />
        <Route path="/invoice/create-invoice" element={<Payments />} />
        <Route path="/donations" element={<Donation />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/pos-terminal" element={<PosTerminal />} />
        <Route path="/mass-payouts" element={<MassPayouts />} />
      </Route>
      <Route path="/">
        <Route path="/subscriptions/create" element={<NewSubscription/>} />
        <Route path="/mass-payouts/create" element={<NewMassPayouts/>} />
      </Route>
    </Routes>
  );
}
export default InvoiceRoutes;
