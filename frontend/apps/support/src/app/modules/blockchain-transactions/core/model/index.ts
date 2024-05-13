export interface IListTransaction {
  currency: string;
  created_at: string;
  amount: string;
  fee: number;
  id: string;
  type: string;
}

export type Params = {
  id: string;
};

export type ApiRequestOptions = {
  limit?: number;
  offset?: number;
  transaction_hash?: string;
  type?: string;
  transaction_request__preliminary_transaction__shop?: string | null;
  created_at__gt?: string;
  created_at__lt?: string;
  currency__name?: string;
  transaction_request__preliminary_transaction__shop__owner__email__icontains?: string
};

export interface IDataTransaction {
  id: string;
  payment: string;
  created_at: string;
  transaction_hash: string;
  amount: string;
  currency: string;
  fee: string;
  created_at__gt?: string;
  created_at__lt?: string;
}

export interface IFilter {
  setInputValues: (values: {
    transaction_hash: string;
    type: string;
    transaction_request__preliminary_transaction__shop: string | null;
    created_at__gt: string;
    created_at__lt: string;
    transaction_request__preliminary_transaction__shop__mock: boolean;
    currency__name: string;
    transaction_request__preliminary_transaction__shop__owner__email__icontains: string
  }) => void;
  inputValues: {
    transaction_hash: string;
    type: string;
    transaction_request__preliminary_transaction__shop: string | null;
    created_at__gt: string;
    created_at__lt: string;
    transaction_request__preliminary_transaction__shop__mock: boolean;
    currency__name: string;
    transaction_request__preliminary_transaction__shop__owner__email__icontains: string
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  datePickerState: any;
  setDatePickerState:(values: string[]) => void;
}
