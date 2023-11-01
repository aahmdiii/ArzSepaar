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
