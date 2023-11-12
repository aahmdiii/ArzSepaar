import { ReactNode } from 'react';

export type WithChildren = {
  children?: ReactNode;
};



export type InvoiceTabType = {
  label: string;
  value: string;
  isDisable: boolean;
};

export type InvoiceParam = {
  id: string;
};

export type GeneratePaymentParam = {
  id: string;
  data:any
};
export type PaymentInfoType= {
  address: string;
  currency: string;
  shop_name?: string;
  order_id: string;
  order_description: string;
  coin_code: string,
  network_name: string,
  amount: number;
  due_date: string;
}

export interface IShopCurrency {
  currency_id: string;
  coin_name: string;
  currency_name: string;
  name: string;
  currency_popular: string;
  currency_stable: string;
}

export interface IInvoiceDto {
  id: string;
  created_at: string;
  modified_at: string;
  reference: string;
  order_id: string | null;
  order_description: string | null;
  amount: number;
  currency: string;
  shop_name: string;
  shop_active: boolean;
  shop_currencies: IShopCurrency[];
}

