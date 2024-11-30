import { ReactNode } from 'react';

export type WithChildren = {
  children?: ReactNode;
};

export type InvoiceTabType = {
  label: string;
  value: string;
  isDisable: boolean;
};

export type ApiParam = {
  id: string;
};

export type GeneratePaymentParam = {
  id: string;
  data: any;
};

export interface IShopCurrency {
  currency_id: string;
  coin_name: string;
  coin_code?: string;
  active?: boolean;
  name: string;
  fiat?: boolean;
  currency_popular: string;
  currency_stable: string;
  currency_name?: string;
  network_name?: string;
  network_token_standard?: string
  label?:string;
}

export interface IInvoice {
  id: string;
  amount: number;
  amount_value: number;
  currency: string;
  shop_name: string;
  shop_active: boolean;
  network_name?: string;
  network_token_standard?: string;
  coin_code?: string;
  coin_is_native ?:boolean;
  shop_currencies: IShopCurrency[];
  payment_created_at ?: string;
  payment_id ?: string;
}
