import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import {
  IColorStatus,
  ITitlesOrderTransactionModal,
} from '@merchant/app/modules/transactions/core/model';
import successIcon from '@new-zion/assets/png/check-mark.png';
import pendingIcon from '@new-zion/assets/png/pending-mark.png';
import expiredIcon from '@new-zion/assets/png/uncheck-mark.png';

export const listTabsItemTransactions: IListTabsItem[] = [
  {
    label: 'Payments',
    value: 'payments',
    isDisable: false,
  },
  {
    label: 'Conversions',
    value: 'conversions',
    isDisable: false,
  },
  {
    label: 'Withdrawals',
    value: 'withdrawals',
    isDisable: false,
  },
];

export const paymentsTransactionsStatus = [
  {
    label: 'All status',
    value: '',
  },
  {
    label: 'Accepting',
    value: '1',
  },
  {
    label: 'Pending',
    value: '2',
  },
  {
    label: 'Confirming',
    value: '3',
  },
  {
    label: 'Expired',
    value: '4',
  },
  {
    label: 'Completed',
    value: '5',
  },
  {
    label: 'Rejected',
    value: '6',
  },
  {
    label: 'Refunding',
    value: '7',
  },
  {
    label: 'Refunded',
    value: '8',
  },
  {
    label: 'Canceled',
    value: '9',
  },
  {
    label: 'Delayed',
    value: '10',
  },
  {
    label: 'Underpaid',
    value: '11',
  },
  {
    label: 'Overpaid',
    value: '12',
  },
  {
    label: 'Multiple',
    value: '13',
  },
  {
    label: 'Resolved',
    value: '14',
  },
];

export const conversionsTransactionStatus = [
  {
    label: 'All status',
    value: '',
  },
  {
    label: 'Accepting',
    value: '1',
  },
  {
    label: 'Pending',
    value: '2',
  },
  {
    label: 'Confirming',
    value: '3',
  },
  {
    label: 'Completed',
    value: '5',
  },
];

export const paymentsTransactionsFixedRate = [
  {
    label: 'Fixed Rate',
    value: '',
  },
  {
    label: 'True',
    value: 'true',
  },
  {
    label: 'False',
    value: 'false',
  },
];

export const paymentsTransactionsCurrency = [
  {
    label: 'BTC',
    value: '1',
  },
  {
    label: 'TRX',
    value: '2',
  },
];

export const paymentsListHeaderTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Payment Amount',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Receive Amount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'outcome Amount',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'Status',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '7',
    label: 'Action',
    textAlign: 'center',
  },
];

export const paymentsListHeaderTableMobile: IHeaderCell[] = [
  { id: 'reference', label: 'reference', textAlign: 'center' },
  { id: 'amount', label: 'Payment Amount', textAlign: 'center' },
  { id: 'status', label: 'Status', textAlign: 'center' },
  { id: 'Created_at', label: 'Created At', textAlign: 'center' },
  { id: 'action', label: 'Action', textAlign: 'center' },
];
export const paymentsListHeaderTableMiniMobile: IHeaderCell[] = [
  { id: 'reference', label: 'Reference', textAlign: 'center' },
  { id: 'amount', label: 'Payment Amount', textAlign: 'center' },
  { id: 'status', label: 'Status', textAlign: 'center' },
  { id: 'action', label: 'Action', textAlign: 'center' },
];

export const conversionsListHeaderTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Amount from',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Amount to',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'Last updated at',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Status',
    textAlign: 'center',
  },
];
export const conversionsListHeaderTableMobile: IHeaderCell[] = [
  {
    id: 'amountTO',
    label: 'Amount to',
    textAlign: 'center',
  },
  {
    id: 'CreatedAt',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: 'status',
    label: 'Status',
    textAlign: 'center',
  },
];

export const withdrawalsListHeaderTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Amount',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Address',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'Last updated at',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Status',
    textAlign: 'center',
  },
];
export const withdrawalsListHeaderTableMobile: IHeaderCell[] = [
  {
    id: 'amount',
    label: 'Amount',
    textAlign: 'center',
  },
  {
    id: 'created_at',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: 'status',
    label: 'Status',
    textAlign: 'center',
  },
];

export const fieldOrderTransactionModal = [
  'invoice_reference',
  'invoice_amount',
  'rate',
  'reference',
  'status',
  'invoice_order_id',
  'invoice_description',
  'fee',
  'commission',
  'amount',
  'received_amount',
  'outcome_amount',
  'created_at',
  'modified_at',
  'address',
  'deposit_hash',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];

export const titlesOrderTransactionModal: ITitlesOrderTransactionModal = {
  amount: 'Pay price',
  created_at: 'Created at',
  modified_at: 'Updated at',
  received_amount: 'Actually paid',
  fee: 'Fee',
  commission: 'Commission',
  outcome_amount: 'Outcome Amount',
  rate: 'Currency Rate',
  address: 'Payin address',
  fixed_rate: 'Fixed rate',
  fee_paid_by_user: 'Fee paid user',
  commission_paid_by_user: 'Commission paid user',
  deposit_hash: 'Payin hash',
  invoice_order_id: 'Order id',
  invoice_description: 'Order Descriptions',
  invoice_reference: 'Invoice reference',
  reference: 'Payment reference',
  invoice_currency: 'Order Descriptions',
  invoice_amount: 'Oiginal price',
  status: 'Status',
};

export const feePaidByUser = [
  {
    label: 'Fee paid by user',
    value: '',
  },
  {
    label: 'True',
    value: 'true',
  },
  {
    label: 'False',
    value: 'false',
  },
];

export const statusConversions = [
  {
    label: 'All status',
    value: '',
  },
  {
    label: 'Accepting',
    value: '',
  },
];

export const colorStatus: IColorStatus = {
  accepting: '#84cc16',
  success: '#84cc16',
  completed: '#84cc16',
  finished: '#84cc16',
  active: '#ff2121',
  expired: '#ff2121',
  rejected: '#ff2121',
  Inactive: '#ff2121',
  pending: '#FBC132',
  overpaid: '#FBC132',
  delayed: '#FBC132',
  underpaid: '#FBC132',
  processing: '#FBC132',
  confirming: '#FBC132',
  multiple: '#FBC132',
};

export const iconStatus: IColorStatus = {
  accepting: successIcon,
  success: successIcon,
  completed: successIcon,
  finished: successIcon,
  expired: expiredIcon,
  rejected: expiredIcon,
  pending: pendingIcon,
  overpaid: pendingIcon,
  delayed: pendingIcon,
  underpaid: pendingIcon,
  processing: pendingIcon,
  confirming: pendingIcon,
};
