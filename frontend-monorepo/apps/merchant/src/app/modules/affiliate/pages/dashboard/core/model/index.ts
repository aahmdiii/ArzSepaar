export interface IWithdrawalHistory {
  reference: string,
  amount: string,
  address: string,
  createAt: string,
  lastUpdate: string,
  status: string,
}

export interface IRows {
  reference: string,
  amount: string,
  date: string,
  email: string,
}

export interface IReferralTable {
  level: string,
  email : string,
  transaction: string,
  amount: string,
}
