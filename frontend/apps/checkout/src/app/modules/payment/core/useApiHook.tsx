import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';
import { PAYMENT_STATUS, PaymentInfoType } from '@checkout/app/modules/payment/core/model';
import { paymentApi } from '@checkout/app/modules/payment/core/service';

const POLL_MS = 5000;

// Statuses after which the payment can no longer change → stop polling.
const TERMINAL_STATUSES: PAYMENT_STATUS[] = [
  PAYMENT_STATUS.COMPLETED,
  PAYMENT_STATUS.OVERPAID,
  PAYMENT_STATUS.UNDERPAID,
  PAYMENT_STATUS.MULTIPLE,
  PAYMENT_STATUS.RESOLVED,
  PAYMENT_STATUS.EXPIRED,
  PAYMENT_STATUS.CANCELED,
  PAYMENT_STATUS.REJECTED,
];

export const isTerminalStatus = (status?: PAYMENT_STATUS | null): boolean =>
  !!status && TERMINAL_STATUSES.includes(status);

export interface PaymentQueryResult {
  paymentInfo: PaymentInfoType | null;
  status: PAYMENT_STATUS | null;
  isLoading: boolean;
  isNotFound: boolean;
}

type Resp = AxiosResponse<PaymentInfoType> | null;

/**
 * Polls GET payments/:id/ every 5s. Fixes several polling bugs of the old page:
 *  - queryKey now includes the payment id (avoids cross-payment cache bleed);
 *  - refetchIntervalInBackground keeps it alive while the tab is backgrounded
 *    (the customer is usually in their wallet app when they pay);
 *  - polling stops on terminal statuses and on not-found responses.
 *
 * Note: the shared axios response interceptor swallows 4xx/5xx (it resolves with
 * `undefined` instead of rejecting), so a missing/invalid payment surfaces here as
 * a settled-but-empty response rather than a react-query error.
 */
const usePaymentStatus = (): PaymentQueryResult => {
  const { id } = useParams();

  const query = useQuery(
    ['paymentStatus', id],
    // The shared axios interceptor resolves `undefined` on 4xx/5xx instead of
    // rejecting; coerce to `null` so react-query treats it as a valid (empty)
    // result rather than throwing "data cannot be undefined".
    () =>
      paymentApi
        .getPaymentStatus({ id: id as string })
        .then((r) => (r ?? null) as Resp),
    {
      enabled: Boolean(id),
      retry: false,
      refetchOnWindowFocus: false,
      refetchIntervalInBackground: true,
      refetchInterval: (data: Resp | undefined) => {
        const info = data?.data;
        if (!info) return false; // empty / not-found → stop
        return isTerminalStatus(info.status) ? false : POLL_MS;
      },
    }
  );

  const paymentInfo = (query.data as Resp)?.data ?? null;
  const isNotFound = !id || (!query.isLoading && query.isFetched && !paymentInfo);

  return {
    paymentInfo,
    status: paymentInfo?.status ?? null,
    isLoading: Boolean(id) && query.isLoading,
    isNotFound,
  };
};

export default usePaymentStatus;
