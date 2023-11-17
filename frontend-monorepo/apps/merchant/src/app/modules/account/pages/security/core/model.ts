import {ReactNode} from 'react';

export interface IRows {
  date: string,
  Ip: ReactNode,
  location: string,
  status: boolean,
  statusMessage: string | boolean
}

export interface ILatestSessionTableItem {
  created_at: string,
  id: string,
  ip_address: string,
  user: string,
};
export interface ILatestSessionTable {
  latestSessions: ILatestSessionTableItem[]
};

export interface IParams {
  id?: string,
  params: {
    limit: number,
    offset: number,
  }
}

export interface IShopWallets {
  shop?: string,
  currency: string,
  address: string,
  status?: string,
  token?: string
}

export interface ICreatePayoutWallets {
  id?: string,
  payload: IShopWallets,
}

export interface ICreateIps {
  id?: string,
  payload: {
    token: string,
    address: string
  }
}
