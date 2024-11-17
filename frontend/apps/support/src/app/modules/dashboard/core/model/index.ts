export interface IWidget {
  title: string;
  value: string | number | undefined;
  percent?: string | number;
  isLoading: boolean;
}

export interface IDataMonthly {
  created_at: string;
  transaction_request_type: string;
  value: string;
}

export interface IDataPreliminaryShares {
  preliminary: string;
  percentage: string;
  value: string;
}

export interface IDataCurrencyShares {
  currency: string;
  percentage: string;
  value: string;
  label?:string
}

export interface IBar {
  withdrawal: [string];
  payment: [string];
  createdAt: string[];
  monthlyBalanceLoading: boolean;
}

export interface IListShop {
  name: string;
  active: boolean;
  balance: string;
  created_at: string;
  id: string;
}

export interface IListRange {
  network: string;
  fee: string;
  fee_percentage: number;
}
