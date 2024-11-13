export interface IListTabsItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export interface IConversion {
  reference: string;
  amount: number;
  currency: string;
  converted_amount: number;
  commission: number;
  type: number;
  created_at: string;
  status: string;
  id: string;
  destination_currency: string;
  destination_coin_code: string;
  destination_coin_is_native: boolean;
  destination_coin_name: string;
  destination_network_token_standard: string;
  shop_name: string;
  owner_email: string;
}

export interface IListWithdrawal {
  reference: string;
  amount: number;
  address: string;
  created_at: string;
  status: string;
  id: string;
  currency: string;
  shop_name: string;
  owner_email: string;
}

export interface IListPayment {
  reference: string;
  amount: string;
  shop_name: string;
  owner_email: string;
  currency: string;
  created_at: string;
  status: string;
  id: string;
}

export interface IApiConversion {
  limit?: number;
  offset?: number;
  type?: string;
  status?: string;
  created_at__gt?: string;
  created_at__lt?: string;
  preliminary_transaction__shop?: string | null;
}

export interface IFilterSectionPayment {
  limit?: number;
  offset?: number;
  type?: string;
  status?: string;
  feePaidByUser?: string;
  fixesRate?: string;
  orderId?: string;
  reference?: string;
  transactionHash?: string;
  createdAtGt?: string;
  createdAtLt?: string;
  shop?: string | null;
}

export interface IFilterSectionWithdrawal {
  limit?: number;
  offset?: number;
  address?: string;
  reference?: string;
  type?: string;
  status?: string;
  createdAtGt: string;
  createdAtLt: string;
  shop?: string | null;
}

export interface APIWithdrawal {
  limit?: number;
  offset?: number;
  address__icontains?: string;
  reference__icontains?: string;
  type?: string;
  status?: string;
  created_at__gt?: string;
  created_at__lt?: string;
  preliminary_transaction__shop?: string | null;
}

export interface APIPayment {
  limit?: number;
  offset?: number;
  fee_paid_by_user?: string;
  reference__icontains?: string;
  type?: string;
  status?: string;
  fixed_rate?: string;
  preliminary_transaction__shop__owner__email__icontains?: string;
  transactions__transaction_hash__icontains?: string;
  created_at__gt?: string;
  created_at__lt?: string;
  preliminary_transaction__shop?: string | null;
  currency__name?: string;
  wallet__address?: string;
}

export interface IFilterConversion {
  setInputValues: (values: {
    type: string;
    status: string;
    created_at__gt: string;
    created_at__lt: string;
    preliminary_transaction__shop: string | null;
    preliminary_transaction__shop__mock: boolean;
  }) => void;
  inputValues: {
    type: string;
    status: string;
    created_at__gt: string;
    created_at__lt: string;
    preliminary_transaction__shop: string | null;
    preliminary_transaction__shop__mock: boolean;
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  datePickerState: any;
  setDatePickerState: (values: string[]) => void;
}

export interface IFilterPayment {
  setInputValues: (values: {
    fee_paid_by_user: string;
    fixed_rate: string;
    status: string;
    status__in: any;
    preliminary_transaction__shop__owner__email__icontains: string;
    preliminary_transaction__shop__name__icontains: string;
    reference__icontains: string;
    type: string;
    transactions__transaction_hash__icontains: string;
    preliminary_transaction: string;
    created_at__gt: string;
    created_at__lt: string;
    preliminary_transaction__shop: string | null;
    preliminary_transaction__shop__mock: boolean;
    currency__name: string;
    order_id__icontains: string;
    wallet__address: string;
  }) => void;
  inputValues: {
    fee_paid_by_user: string;
    fixed_rate: string;
    status__in: any;
    preliminary_transaction__shop__owner__email__icontains: string;
    preliminary_transaction__shop__name__icontains: string;
    reference__icontains: string;
    type: string;
    transactions__transaction_hash__icontains: string;
    preliminary_transaction: string;
    created_at__gt: string;
    created_at__lt: string;
    preliminary_transaction__shop: string | null;
    preliminary_transaction__shop__mock: boolean;
    currency__name: string;
    order_id__icontains: string;
    wallet__address: string;
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  datePickerState: any;
  setDatePickerState: (values: string[]) => void;
}

export interface IFilterWithdrawal {
  setInputValues: (values: {
    address__icontains: string;
    reference__icontains: string;
    type: string;
    status: string;
    created_at__gt: string;
    created_at__lt: string;
    preliminary_transaction__shop: string | null;
    preliminary_transaction__shop__mock: boolean;
  }) => void;
  inputValues: {
    address__icontains: string;
    reference__icontains: string;
    type: string;
    status: string;
    created_at__gt: string;
    created_at__lt: string;
    preliminary_transaction__shop: string | null;
    preliminary_transaction__shop__mock: boolean;
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  datePickerState: any;
  setDatePickerState: (values: string[]) => void;
}

export type Params = {
  id: string;
};

export type Payload = {
  id: string;
  body: object;
};
