export interface IWithdrawalHistory {
  reference__icontains: string,
  amount: string,
  address: string,
  createAt: string,
  lastUpdate: string,
  status: string,
}

export interface IRows {
  reference__icontains: string,
  amount: string,
  date: string,
  email: string,
}

export interface IReferralTable {
  level: string,
  email: string,
  total_amount: string,
  transaction_count: number,
  id: string,
}
