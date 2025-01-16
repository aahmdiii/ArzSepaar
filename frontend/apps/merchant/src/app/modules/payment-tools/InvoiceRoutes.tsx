import { Navigate, Route, Routes } from 'react-router-dom';
import InvoiceTools from './pages';
import Donation from '@merchant/app/modules/payment-tools/pages/donation';
import Payments from '@merchant/app/modules/payment-tools/pages/payments';
import Subscriptions from '@merchant/app/modules/payment-tools/pages/subscribtion';
import InvoiceLink from '@merchant/app/modules/payment-tools/pages/invoice-link';
import PosTerminal from '@merchant/app/modules/payment-tools/pages/pos-terminal';
import MassPayouts from '@merchant/app/modules/payment-tools/pages/mass-withdraw';
import Fiat from '@merchant/app/modules/payment-tools/pages/fiat';
import NewMassPayouts from '@merchant/app/modules/payment-tools/pages/create-mass-withdraw/NewMassPayouts';
import CreateSubscription from '@merchant/app/modules/payment-tools/pages/subscribtion/components/create-subscription';
import EditSubscription from '@merchant/app/modules/payment-tools/pages/subscribtion/components/EditSubscription';
import CreateFiat from '@merchant/app/modules/payment-tools/pages/create-fiat';

const InvoiceRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<InvoiceTools />}>
        <Route path="/" element={<InvoiceLink />} />
        <Route path="/donations" element={<Donation />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/pos-terminals" element={<PosTerminal />} />
        <Route path="/mass-withdrawals" element={<MassPayouts />} />
        <Route path="/fiat" element={<Fiat />} />
      </Route>
      <Route path="/">
        <Route path="/invoices/create-payment-tools" element={<Payments />} />
        <Route path="/subscriptions/create" element={<CreateSubscription />} />
        <Route path="/mass-withdrawals/create" element={<NewMassPayouts />} />
        <Route path="/fiat/create" element={<CreateFiat />} />
        <Route path="/subscriptions/edit/:id" element={<EditSubscription />} />
      </Route>
      <Route path="*" element={<Navigate to={'/error/404'} />} />
    </Routes>
  );
};
export default InvoiceRoutes;
