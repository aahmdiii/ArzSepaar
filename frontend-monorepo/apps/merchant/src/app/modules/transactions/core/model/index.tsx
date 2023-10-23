export interface IPaymentTable {
    reference: string,
    paymentAmount: string,
    receiveAmount: string,
    outcomeAmount: string,
    status: string,
    createdAt: string,
}


export interface IConversionsTable {
  reference: string,
  amountFrom: string,
  amountTo: string,
  createdAt: string,
  lastUpdate: string,
  status: string
}

export interface IWithdrawals {
  reference: string,
  amount: string,
  address: string,
  createdAt: string,
  lastUpdate: string,
  status: string
}
