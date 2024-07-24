import { ReactNode } from 'react';

export interface IPaymentData {
  reference: string;
  amount: string;
  order_id: string;
  order_description: string;
  type: string;
  status: string;
  address: ReactNode;
  currency: string;
  currency_network: string,
  received_amount: string;
  outcome_amount: string;
  fixed_rate: string;
  fee_paid_by_user: string;
  commission: string;
  commission_paid_by_user: string;
  rate: string;
  invoice_reference: string;
  invoice_currency: string;
  invoice_amount: string;
  deposit_hash: string;
  owner_email: string;
  shop_name: string;
  shop: string;
  deposit_kyt_score: string;
  network_explorer_url: string;
  outcome_equivalent_amount: string;
  real_fee: string;
  profit: string;
  fee_difference: string;
}
export interface ILabelValue {
  label: string,
  value: ReactNode;
  color?: () => void,
  fontSize?: string,
  isEdit?: boolean,
  setOpen?: (value: boolean) => void,
  isLoading: boolean,
  network_explorer_url?: string
}

export interface ITime {
  label: string;
  value: string;
}
