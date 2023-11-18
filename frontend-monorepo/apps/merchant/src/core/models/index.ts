import { ReactNode } from 'react';

export type WithChildren = {
  children?: ReactNode;
};

export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}


export interface INavItem {
  path: string,
  icon: ReactNode,
  title: string
}

export interface ILanguageSelect {
  title: string,
  value: string
  icon: ReactNode,
}

export type Params = {
  id: string | undefined;
  params?: object
}

export type ParamsId = {
  id: string | undefined;
}

export type PayloadReferral = {
  id: string,
  body: {
    name: string,
    page: number,
    slug: string
  }
}

export type DeleteReferral = {
  id: string,
  referralId: string
}


export interface IBodyPostLink {
  id: string,
  body: {
    slug: string
  }
}

export interface ICurrenciesItem {
  active: boolean
  auto_convert: boolean
  commission_paid_by_user: boolean,
  currency_fee: string,
  currency_id: string,
  currency_name: string,
  currency_popular: 'False' | 'True',
  currency_price: string
  currency_stable: string,
  fee_paid_by_user: boolean,
  id: string
}

export type CreateWithPassword = {
  payload: {
  name: string,
  password: string
  }
}

export interface IUpdateShop {
  id: string
  payload: {
    active?: boolean,
    password: string,
    name?: string,
    webhook_url?: string
  }
}

export interface IGetMembers {
  shopId?: string,
  payload: any
}
export interface ICreateMember {
  shopId?: string,
  payload: {
    user: string,
    invoices: number,
    payments: number,
    api_keys: number,
    balances: number,
    shop_settings: number
  }
}
