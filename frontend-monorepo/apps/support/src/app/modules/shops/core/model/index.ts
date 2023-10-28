import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface IListAPIKey {
  listAPIKey: any,
}

export interface IListWallet {
  listWallet: any,
}

export interface IListIPs {
  listIPs: any,
}

export interface IListCommission {
  list: any,
}

export interface IShopsList {
  name: string,
  created_at: string,
  active: string,
  id: number,
}
