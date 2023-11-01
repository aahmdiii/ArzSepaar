import {ReactNode} from 'react';

export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}

export interface IGridSection {
  children: ReactNode,
}

export interface IConversion {
  reference: string,
  amount_from: number,
  amount_to: number,
  created_at: string
  status: string,
  id: number,
}

export interface IListWithdrawal {
  reference: string,
  amount: number,
  address: string,
  created_at: string,
  status: string,
  id: number,
}

export interface IGridSection {
  children: ReactNode,
}

export interface IListPayment {
  reference: string,
  amount: string,
  address: string,
  currency: string,
  created_at: string,
  status: string,
  id: string,
}
