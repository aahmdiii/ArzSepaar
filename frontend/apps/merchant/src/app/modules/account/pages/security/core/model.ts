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

export interface IDeletedItem {
  shopId?: string,
  id: string
}

export interface IShopWallets {
  shop?: string,
  currency: string,
  coin_code?: string,
  network_token_standard?: string,
  address: string,
  created_at?: string,
  token?: string,
  id?: string
}

export interface ICreatePayoutWallets {
  id?: string,
  payload: IShopWallets,
}
export interface IDeleteWithdrawalWallet {
  shopId?: string,
  id: string,
}

export interface ICreateIps {
  id?: string,
  payload: {
    token: string,
    address: string
  }
}
