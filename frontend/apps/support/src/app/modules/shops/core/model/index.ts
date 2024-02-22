import { ReactNode } from 'react';

export interface IGridSection {
  children: ReactNode;
}

export interface IListAPIKey {
  key: string;
  user_email: string;
  created: string;
  id: string;
}

export interface IShopsList {
  name: string;
  created_at: string;
  active: string;
  id: string;
  owner_email: string;
  webhook_url: string;
  balance: string;
  commission_rate: string;
}

export interface IPaymentList {
  underpaid_threshold: string;
  overpaid_threshold: string;
}

export interface IParamsShop {
  id: string,
  payload: {
    name__icontains?: string;
    webhook_url?: string;
    commission_rate?: string;
  }
}

export type ShopsApiRequestOptions = {
  limit?: number;
  offset?: number;
  name__icontains?: string;
  owner__email__icontains?: string;
  active?: string;
  owner?: string | null;
  created_at__gt?: string;
  created_at__lt?: string;
};

export type Params = {
  id: string;
};

export type ParamsWalletAndIP = {
  id: string;
  params: {
    limit: number;
    offset: number;
  };
};

export type Payload = {
  shop: string;
  address: string;
  currency?: string;
};

export interface IFilterSession {
  limit?: number;
  offset?: number;
  name?: string;
  email?: string;
  active?: string;
  owner: string | null;
  createdAtGt: string;
  createdAtLt: string;
}

export interface IFilter {
  setInputValues: (values: {
    name__icontains: string;
    owner__email__icontains: string;
    active: string;
    owner: string | null;
    created_at__gt: string;
    created_at__lt: string;
  }) => void;
  inputValues: {
    name__icontains: string;
    owner__email__icontains: string;
    active: string;
    owner: string | null;
    created_at__gt: string;
    created_at__lt: string;
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  owner: string | null;
  datePickerState: any;
  setDatePickerState:(values: string[]) => void;
}

export interface ICurrenciesData {
  currency_name: string;
  fee_paid_by_user: string;
  commission_paid_by_user: string;
  auto_convert: string;
  id?: string;
}

export interface IOptionSelect {
  label: string;
  value: string;
}

export interface IDataPostWallet {
  address: string;
  currency: string;
}
