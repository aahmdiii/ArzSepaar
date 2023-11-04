import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface IListAPIKey {
  key: string,
  user_email: string,
  created_at: string,
  id: string,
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
  owner_email: string,
}

export interface IPaymentList {
  underpaid_threshold: string,
  overpaid_threshold: string,
}

export type ShopsApiRequestOptions = {
  limit?: number;
  offset?: number;
  name__icontains?: string,
  owner__email__icontains?: string,
  active?: string,

};

export type Params = {
  id: string;
};

export type ParamsWalletAndIP = {
  id: string;
  params: {
    limit: number,
    offset: number,
  }
};

export type Payload = {
  id: string,
  body: {
    address: string
  }
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  name?: string,
  email?: string,
  active?: string,
}

export interface IFilter {
  setInputValues: (values: {
    name__icontains: string,
    owner__email__icontains: string,
    active: string,
  }) => void,
  inputValues: {
    name__icontains: string,
    owner__email__icontains: string,
    active: string,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}
