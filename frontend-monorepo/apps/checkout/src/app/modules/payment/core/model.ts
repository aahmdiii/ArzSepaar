export type TimerType = {
  days: number;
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
  OVERPAID='OverPaid',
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
  due_date: string;
}

