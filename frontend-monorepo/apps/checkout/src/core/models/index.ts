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
  currency_name: string;
  active?: boolean;
  name: string;
  currency_popular: string;
  currency_stable: string;
}

export interface IInvoice {
  id: string;
  amount: number;
  shop_name: string;
  shop_active: boolean;
  shop_currencies: IShopCurrency[];
}

