export interface IPaymentTable {
  amount: string;
  commission_paid_by_user: boolean;
  coin_code: string;
  network_token_standard?: string;
  created_at: string;
  currency: string;
  deposit_block_date: null | string;
  deposit_hash: null | string;
  fee_paid_by_user: boolean;
  fixed_rate: boolean;
  id: string;
  fee: string;
  invoice_amount: null | string;
  invoice_currency: null | string;
  invoice_reference: string;
  modified_at: string;
  order_description: null | string;
  order_id: null | string;
  outcome_amount: string;
  rate: null | string;
  received_amount: string;
  reference: string;
  status: string;
  network_explorer_url?: string;
  [key: string]: string | null | boolean | undefined;
}

export interface IPaymentTableProp {
  paymentsList: IPaymentTable[];
  isLoading: boolean;
  count: number;
  getPaymentsTransactions: (value: object | undefined) => void;
  filterProps: object;
}

export interface IWithdrawals {
  reference__icontains: string;
  paymentAmount: string;
  receiveAmount: string;
  outcomeAmount: string;
  status: string;
  createdAt: string;
}

export interface IConversionsTable {
  reference__icontains: string;
  amountFrom: string;
  amountTo: string;
  createdAt: string;
  lastUpdate: string;
  status: string;
}

export interface IWithdrawals {
  reference__icontains: string;
  address: string;
  amount: string;
  coin_code: string;
  network_token_standard: string;
  commission: string;
  created_at: string;
  currency: string;
  name: string;
  fee: string;
  id: string;
  modified_at: string;
  note: string;
  reference: string;
  shop: string;
  status: string;
}

export interface IWithdrawalsProps {
  withdrawals: IWithdrawals[];
  isLoading: boolean;
}

export interface ITableConversions {
  amount: string;
  converted_amount: string;
  created_at: string;
  name_from: string;
  name_to: string;
  coin_code: string;
  network_token_standard?: string;
  destination_network_token_standard: string;
  destination_coin_code: string;
  destination_coin_is_native: boolean;
  destination_coin_name: string;
  id: string;
  modified_at: string;
  reference: string;
  status: string;
  destination_currency: string;
  currency: string;
  coin_is_native?: boolean;
}

export interface ITableConversionsProps {
  conversionsList: ITableConversions[];
  isLoading: boolean;
}

export interface IPaymentModal {
  isOpen: boolean;
  setIsOpen: (event: boolean) => void;
  listTable: IPaymentTable;
  resolve: () => void;
  loading: boolean;
}

export interface IFieldInput {
  reference__icontains: string;
  transactions__transaction_hash__icontains: string;
  wallet__address__icontains: string;
  status__in: string[];
  fixed_rate: string | null;
  currency__name: string;
  fee_paid_by_user: string;
  limit: number;
  offset: number;
  created_at__gt: string;
  created_at__lt: string;
  order_id__icontains: string;
  preliminary_transaction__id: string;
}

export interface IOptionItemSelectBox {
  value?: string;
  label?: string;
}

export interface ICurrenciesItem {
  active: boolean;
  auto_convert: boolean;
  coin_code: string;
  network_token_standard: string;
  commission_paid_by_user: boolean;
  fee: string;
  name: string;
  popular: 'False' | 'True';
  price: string;
  stable: string;
  fee_paid_by_user: boolean;
  id: string;
}

export interface IColorStatus {
  [key: string]: string;
}

export interface ITitlesOrderTransactionModal {
  [key: string]: string;
}
