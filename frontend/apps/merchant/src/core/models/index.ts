import { ReactNode } from 'react';

export type WithChildren = {
  children?: ReactNode;
};

export interface IListTabsItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export interface INavItem {
  path: string;
  icon: string;
  title: string;
}

export interface ILanguageSelect {
  title: string;
  value: string;
  icon: ReactNode;
}

export type Params = {
  id: string | undefined;
  params?: object;
};

export type ParamsId = {
  id: string | undefined;
};

export type ParamsUpdateCoinCategory = {
  id: string | undefined;
  data: object
};

export type ParamsResolve = {
  params: {
    id: string | undefined;
    shopId: string | undefined;
  }
};

export type PayloadReferral = {
  id: string;
  body: {
    name: string;
    page: number;
    slug: string;
  };
};

export type DeleteReferral = {
  id: string;
  referralId: string;
};

export interface IBodyPostLink {
  id: string;
  body: {
    slug: string;
  };
}

export interface ICurrenciesItem {
  active: boolean;
  auto_convert: boolean;
  commission_paid_by_user: boolean;
  fee: string;
  name: string;  
  coin_code: string;
  network_token_standard: string;
  popular: 'False' | 'True';
  price: string;  
  stable: string;
  fee_paid_by_user: boolean;
  id: string;
  fiat ?:boolean;
  coin_is_native ?: boolean;
  label ?: string;
  currency_name?: string;       
  balance?: string;                
  percentage?: number;           
  icon?: ReactNode;   
               
}

export type CreateWithPassword = {
  payload: {
    name: string;
  };
};

export interface IUpdateShop {
  id: string;
  payload: {
    active?: boolean;
    password?: string;
    name?: string;
    webhook_url?: string;
  };
}

export interface IUpdateProfile {
  payload: {
    timezone?: string
  }
}

export interface IGetMembers {
  shopId?: string;
  payload: any;
}

export interface ICreateMember {
  shopId?: string;
  payload: {
    user: string;
    analytics: string,
    payments_tools: string,
    shop_settings: string,
    transactions: string,
    wallet: string,
  };
}

export interface IDeleteMember {
  params: {
    shopId?: string;
    id?: string;
  };
}
