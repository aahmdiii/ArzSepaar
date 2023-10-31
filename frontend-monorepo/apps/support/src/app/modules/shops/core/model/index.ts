import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface IListAPIKey {
  listAPIKey: any,
}

export interface IListWallet {
  address: string,
  status: number,
  created_at: string,
  id: number,
}

export interface IListIPs {
  address: string,
  created_at: string,
  status: number,
  id: number | string,
}

export interface IListCommission {
  list: any,
}

export interface IShopsList {
  name: string,
  created_at: string,
  active: string,
  id: string,
}

export interface IPaymentList {
  underpaid_threshold: string,
  overpaid_threshold: string,
}

export type ShopsApiRequestOptions = {
  limit?: number;
  offset?: number;
};

export type Params = {
  id: string;
};

export type Payload = {
  id: string,
  body: {
    address: string
  }
}
