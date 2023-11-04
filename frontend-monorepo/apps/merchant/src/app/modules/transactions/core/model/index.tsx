export interface IPaymentTable {
  reference__icontains: string,
    paymentAmount: string,
    receiveAmount: string,
    outcomeAmount: string,
    status: string,
    createdAt: string,
}


export interface IConversionsTable {
  reference__icontains: string,
  amountFrom: string,
  amountTo: string,
  createdAt: string,
  lastUpdate: string,
  status: string
}

export interface IWithdrawals {
  reference__icontains: string,
  amount: string,
  address: string,
  createdAt: string,
  lastUpdate: string,
  status: string
}
