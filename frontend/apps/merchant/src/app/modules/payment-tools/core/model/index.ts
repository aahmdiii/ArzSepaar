import { ReactNode } from 'react';

export interface IInvoiceListDto {
  amount: string;
  commission_paid_by_user: null | string;
  created_at: string;
  currency: string;
  fee_paid_by_user: null | string;
  fixed_rate: boolean;
  id: string;
  modified_at: string;
  order_description: null | string;
  order_id: string | null;
  reference: string;
  coin_name: string;
  network_token_standard?: string;
  coin_code: string

  [key: string]: string | null | boolean | undefined;
}

export interface IFiatListDto {
  amount: string;
  commission_paid_by_user: null | string;
  created_at: string;
  currency: string;
  fee_paid_by_user: null | string;
  fixed_rate: boolean;
  id: string;
  modified_at: string;
  order_description: null | string;
  order_id: string | null;
  reference: string;
  coin_name: string;
  network_token_standard?: string;
  coin_code: string

  [key: string]: string | null | boolean | undefined;
}

export interface IResponse {
  results: IInvoiceListDto[];
}

export type Generate = {
  id: string | undefined;
  payload: any;
};

export interface ITableInvoiceLink {
  invoiceList: IInvoiceListDto[];
  setIsOpen: (event: boolean) => void;
  setInformationModal: (row: IInvoiceListDto) => void;
  isLoading: boolean;
}

export interface ITableFiatLink {
  fiatList: IInvoiceListDto[];
  setIsOpen: (event: boolean) => void;
  setInformationModal: (row: IInvoiceListDto) => void;
  isLoading: boolean;
}

export interface IModalWatchTableItem {
  itemsModal: IInvoiceListDto;
  setIsOpen: (event: boolean) => void;
  isOpen: boolean;
}

export interface IPosCreate {
  addPos: (slug: string) => void;
  open: boolean;
  setOpen: (event: boolean) => void;
  isLoading: boolean;
  slug: string;
  setSlug: (event: string) => void;
}

export interface IPosEdit {
  addPos: (slug: string) => void;
  openEditModal: boolean;
  setOpen: (event: boolean) => void;
  isLoading: boolean;
  slug: string;
  setSlug: (event: string) => void;
}

export interface IPosDto {
  created_at: string;
  id: string;
  modified_at: string;
  shop: string;
  slug: string;
  reference: string;
}

export type ParamsPos = {
  id: string | undefined;
  params: {
    limit: number;
    offset: number;
  };
};
export type UpdateParamsPos = {
  shopId: string | undefined;
  slugId: string;
  payload: {
    slug: string;
  };
};

export interface ITitles {
  [key: string]: string;
}

export interface IReadExcel {
  currency: string;
  amount: string;
  address: string;
  note: string;
}

export interface ICustomer {
  email: string;
}

export interface IMasPayout {
  id: string;
  body: {
    withdrawals: IReadExcel[];
    token: string;
  };
}

export interface IReadExcel {
  [key: string]: string;
}

export interface IListCvs {
  currency: string;
  address: string;
  note: string;
  amount: string;
}

export interface ITableMassPayouts {
  cvsList: IListCvs[];
}

export interface IListDonationLink {
  id: string;
  slug: string;
  visited_count: number;
  transactions_count: number;
  reference: string;
  created_at: string;
  active: boolean;
}

export interface IMassWithdrawal {
  reference: string;
  withdrawals: any;
  id: string;
  created_at: string;
  modified_at: string;
  status: string;
}

export interface IWithdrawalInfoTable {
  reference: string;
  status: string;
  amount: number;
  currency: string;
}

export interface IWithdrawalInfo {
  reference: string;
  created_at: string;
  modified_at: string;
  withdrawals: IWithdrawalInfoTable[];

  [key: string]: any;
}

export interface ISubscriptionInfoTable {
  email: string;
  accepted?: string;
  id: string;
  active: string;
}

export interface ISubscriptionInfo {
  reference: string;
  currency: string;
  id: string;
  amount: string;
  order_id: string;
  order_description: string;
  interval_day: string;
  created_at: string;
  modified_at: string;
  customers_count?: number;
  customers: ISubscriptionInfoTable[];
  active: boolean;

  [key: string]: any;
}

export interface ISubscriptions {
  reference: string;
  currency: string;
  id: string;
  amount: string;
  order_id: string;
  order_description: string;
  interval_day: string;
  created_at: string;
  modified_at: string;
  customers: ISubscriptionInfoTable[];
  active: boolean;
}

export interface ICreateSubscription {
  id?: string;
  payload: {
    interval_day: number;
    currency: string;
    amount: string;
    title: string;
    order_id: string;
    order_description: string;
    customers: ICustomer[];
  };
}

export interface IGridSection {
  children: ReactNode;
}

export interface IFilterSession {
  limit?: number;
  offset?: number;
  reference?: string;
  createdAtGt?: string;
  createdAtLt?: string;
}

export interface IOptionSelect {
  label: string;
  value: string;
}

export interface IEditSubscription {
  order_id: string;
  order_description: string;
  currency: string;
  amount: string;
  interval_day: string;
  customers: ICustomer[];
}
