import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AxiosResponse } from 'axios';
import { invoiceApi } from '@checkout/app/modules/invoice/core/service';

type CreatePaymentResp = AxiosResponse<{ id?: string }> | undefined;

/**
 * POST invoices/:id/payments/ → navigate(/payment/:paymentId).
 *
 * The backend is NOT idempotent — a double click used to create two payments.
 * Guarded twice: a synchronous ref check (immune to double clicks within one
 * render) plus the `creating` state that disables the CTA and shows a spinner.
 *
 * The shared axios response interceptor swallows 4xx/5xx (it resolves with
 * `undefined` instead of rejecting), so a failed POST surfaces here as an
 * empty response — treated as an error: the button is re-enabled for a retry
 * (the interceptor has already toasted the reason).
 */
export function useCreatePayment(invoiceId: string | undefined) {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const inFlight = useRef(false);

  const create = async (currency: string): Promise<void> => {
    if (inFlight.current || !invoiceId || !currency) return;
    inFlight.current = true;
    setCreating(true);
    try {
      const resp = (await invoiceApi.generatePayment({
        id: invoiceId,
        data: { currency },
      })) as CreatePaymentResp;
      const paymentId = resp?.data?.id;
      if (paymentId) {
        // Keep the button locked while the router navigates away.
        navigate(`/payment/${paymentId}`);
        return;
      }
    } catch {
      /* network / offline — interceptor already toasted */
    }
    inFlight.current = false;
    setCreating(false);
  };

  return { creating, create };
}
