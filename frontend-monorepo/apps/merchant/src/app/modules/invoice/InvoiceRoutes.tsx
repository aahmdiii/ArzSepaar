import { Navigate, Route, Routes } from 'react-router-dom';
import InvoiceTools from './pages';
import Donation from '@merchant/app/modules/invoice/pages/donation';
import Payments from '@merchant/app/modules/invoice/pages/payments';
import Subscriptions from '@merchant/app/modules/invoice/pages/subscribtion';
import InvoiceLink from '@merchant/app/modules/invoice/pages/invoice-link';
import PosTerminal from '@merchant/app/modules/invoice/pages/pos-terminal';
import MassPayouts from 'apps/merchant/src/app/modules/invoice/pages/mass-withdraw';
import NewMassPayouts from '@merchant/app/modules/invoice/pages/create-mass-withdraw/NewMassPayouts';
import CreateSubscription from 'apps/merchant/src/app/modules/invoice/pages/subscribtion/components/create-subscription';
import EditSubscription from '@merchant/app/modules/invoice/pages/subscribtion/components/EditSubscription';

const InvoiceRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/payment-tools/invoices" />} />
      <Route path="/" element={<InvoiceTools />}>
        <Route path="/invoices" element={<InvoiceLink />} />
        <Route path="/donations" element={<Donation />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/pos-terminals" element={<PosTerminal />} />
        <Route path="/mass-withdrawals" element={<MassPayouts />} />
      </Route>
      <Route path="/">
        <Route path="/invoices/create-invoice" element={<Payments />} />
        <Route path="/subscriptions/create" element={<CreateSubscription />} />
        <Route path="/mass-withdrawals/create" element={<NewMassPayouts />} />
        <Route path="/subscriptions/edit/:id" element={<EditSubscription />} />
      </Route>
      <Route path="*" element={<Navigate to={'/error/404'} />} />
    </Routes>
  );
};
export default InvoiceRoutes;
