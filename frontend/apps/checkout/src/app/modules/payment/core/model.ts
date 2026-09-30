export type TimerType = {
  hours: number;
  minutes: number;
  seconds: number;
};

export enum PAYMENT_STATUS {
  PENDING='Pending',
  CONFIRMING='Confirming',
  COMPLETED='Completed',
  DELAYED='Delayed',
  UNDERPAID='Underpaid',
  OVERPAID='Overpaid',
  MULTIPLE='Multiple',
  EXPIRED='Expired',
  REJECTED='Rejected',
  CANCELED='Canceled',
  RESOLVED='Resolved',
}

export type PaymentParam={
  id:string
}
export type PaymentInfoType= {
  address: string;
  currency: string;
  shop_name?: string;
  order_id: string;
  status:PAYMENT_STATUS,
  order_description: string;
  coin_code: string,
  network_name: string,
  amount: number;
  amount_value: number;
  due_date: string;
  default_referral_slug?: string;
  network_token_standard: string;
  success_url: string | null;
  cancel_url: string | null;
  // Optional fields already present in the GET payments/:id/ response but not
  // previously typed. Added (non-breaking) for the redesigned payment page.
  coin_is_native?: boolean;
  coin_name?: string;
  reference?: string;
  // Amount breakdown (added by a separate, optional backend PR — see
  // feat/payment-fee-breakdown-api). Absent on older gateway deployments;
  // the frontend hides the breakdown section entirely when undefined.
  fee?: number;
  commission?: number;
  fee_paid_by_user?: boolean;
  commission_paid_by_user?: boolean;
  // Final-result fields (absent on older gateway deployments → the checkout
  // falls back to a screen without amounts). Decimal strings; "0" before confirmation.
  received_amount?: string | number | null;
  outcome_amount?: string | number | null;
  // ArzSepaar commission actually charged; null when the server can't split it exactly.
  commission_charged?: string | number | null;
}

