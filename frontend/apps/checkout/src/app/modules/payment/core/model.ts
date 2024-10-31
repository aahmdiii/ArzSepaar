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
}

