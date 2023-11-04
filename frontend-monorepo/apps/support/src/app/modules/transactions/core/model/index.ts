import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface IListTransaction {
  currency: string,
  created_at: string,
  amount: string,
  fee: number,
  id: string,
  type: number,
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
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  transactionHash?: string,
  type?: string,
}

export interface IFilter {
  setInputValues: (values: {
    transaction_hash: string,
    type: string,
  }) => void,
  inputValues: {
    transaction_hash: string,
    type: string,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}
