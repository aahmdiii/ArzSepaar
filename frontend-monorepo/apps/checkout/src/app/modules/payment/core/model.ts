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
