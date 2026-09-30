import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import type { AxiosResponse } from 'axios';
import Invoice from './pages';
import { invoiceApi } from '@checkout/app/modules/invoice/core/service';
import { InvoiceInfo } from '@checkout/app/modules/invoice/core/model';

type InvoiceResp = AxiosResponse<InvoiceInfo> | undefined;

/**
 * Single GET invoices/:id/ for both the pre-check redirects and the page data
 * (the old flow fetched the same endpoint twice: once here, once in the page).
 * While loading, the page renders its skeleton state (invoice={null}).
 *
 * Redirect contract (unchanged):
 *  - payment already created  → /payment/:payment_id (replace)
 *  - shop inactive            → /error/503 with { messageError, statusError }
 *  - fetch error / empty body → /error/404
 * The shared axios interceptor swallows 4xx/5xx and resolves `undefined`, so an
 * empty response is treated as an error here.
 */
const InvoiceGate = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<InvoiceInfo | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setInvoice(null);
    setFailed(false);
    if (!id) {
      setFailed(true);
      return undefined;
    }
    invoiceApi
      .getInvoicesById({ id })
      .then((resp: InvoiceResp) => {
        if (!alive) return;
        if (resp?.data?.id) setInvoice(resp.data);
        else setFailed(true);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (failed) return <Navigate to="/error/404" replace />;

  if (invoice) {
    if (!invoice.shop_active) {
      return (
        <Navigate
          to="/error/503"
          replace
          state={{ messageError: 'Shop does not Exist', statusError: 503 }}
        />
      );
    }
    if (invoice.payment_created_at && invoice.payment_id) {
      return <Navigate to={`/payment/${invoice.payment_id}`} replace />;
    }
  }

  return <Invoice invoice={invoice} />;
};

const InvoiceRoutes = () => {
  return (
    <Routes>
      <Route path="/:id" element={<InvoiceGate />} />
    </Routes>
  );
};

export default InvoiceRoutes;
