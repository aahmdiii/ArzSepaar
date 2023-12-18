import { ReactNode } from 'react';

export interface IGridSection {
  children: ReactNode;
}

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

export interface IFilterSession {
  limit?: number;
  offset?: number;
  transactionHash?: string;
  type?: string;
  shop?: string | null;
  createdAtLt?: string;
  createdAtGt?: string;
}

export interface IFilter {
  setInputValues: (values: {
    transaction_hash: string;
    type: string;
    transaction_request__preliminary_transaction__shop: string | null;
    created_at__gt: string;
    created_at__lt: string;
  }) => void;
  inputValues: {
    transaction_hash: string;
    type: string;
    transaction_request__preliminary_transaction__shop: string | null;
    created_at__gt: string;
    created_at__lt: string;
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  setShowDatePicker: (value: boolean) => void;
  isShowDatePicker: boolean;
}
