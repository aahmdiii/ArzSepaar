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

export interface IBar {
  withdrawal: [string];
  payment: [string];
  createdAt: [string];
  monthlyBalanceLoading: boolean;
}
