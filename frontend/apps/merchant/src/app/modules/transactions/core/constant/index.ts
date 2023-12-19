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
    label: 'Pending',
    value: 'PENDING',
  },
  {
    label: 'Confirming',
    value: 'CONFIRMING',
  },
  {
    label: 'Expired',
    value: 'EXPIRED',
  },
  {
    label: 'Completed',
    value: 'COMPLETED',
  },
  {
    label: 'Rejected',
    value: 'REJECTED',
  },
  {
    label: 'Delayed',
    value: 'DELAYED',
  },
  {
    label: 'Underpaid',
    value: 'UNDERPAID',
  },
  {
    label: 'Overpaid',
    value: 'OVERPAID',
  },
  {
    label: 'Multiple',
    value: 'MULTIPLE',
  },
];

export const conversionsTransactionStatus = [
  {
    label: 'All status',
    value: '',
  },
  {
    label: 'Approving',
    value: 'APPROVING',
  },
  {
    label: 'Pending',
    value: 'PENDING',
  },
  {
    label: 'Disapproved',
    value: 'DISAPPROVED',
  },
  {
    label: 'Completed',
    value: 'COMPLETED',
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
    label: 'Outcome Amount',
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
  'reference',
  'status',
  'order_id',
  'order_description',
  'fee',
  'commission',
  'amount',
  'received_amount',
  'outcome_amount',
  'rate',
  'created_at',
  'modified_at',
  'address',
  'deposit_hash',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];

export const titlesOrderTransactionModal: ITitlesOrderTransactionModal = {
  amount: 'Amount',
  created_at: 'Created at',
  modified_at: 'Modified at',
  received_amount: 'Received amount',
  fee: 'Fee',
  commission: 'Commission',
  outcome_amount: 'Outcome amount',
  rate: 'Rate',
  address: 'Address',
  fixed_rate: 'Fixed rate',
  fee_paid_by_user: 'Fee paid by user',
  commission_paid_by_user: 'Commission paid by user',
  deposit_hash: 'Deposit hash',
  order_id: 'Order id',
  order_description: 'Order Descriptions',
  reference: 'Reference',
  invoice_currency: 'Order Descriptions',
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
  accepting: '#09BA69',
  success: '#09BA69',
  completed: '#09BA69',
  finished: '#09BA69',
  approved: '#09BA69',
  approving: '#FBC132',
  active: '#09BA69',
  expired: '#ff2121',
  rejected: '#ff2121',
  Inactive: '#ff2121',
  disapproved: '#ff2121',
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
  disapproved: expiredIcon,
  approving: pendingIcon,
  rejected: expiredIcon,
  pending: pendingIcon,
  overpaid: pendingIcon,
  delayed: pendingIcon,
  underpaid: pendingIcon,
  processing: pendingIcon,
  confirming: pendingIcon,
};
