import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import {
  IColorStatus,
  ITitlesOrderTransactionModal,
} from '@merchant/app/modules/transactions/core/model';
import successIcon from '@new-arzsepaar/assets/png/check-mark.png';
import pendingIcon from '@new-arzsepaar/assets/png/pending-mark.png';
import expiredIcon from '@new-arzsepaar/assets/png/uncheck-mark.png';

export const listTabsItemTransactions: IListTabsItem[] = [
  {
    label: 'tabs.payments',
    value: '',
    isDisable: false,
  },
  {
    label: 'tabs.conversions',
    value: 'conversions',
    isDisable: false,
  },
  {
    label: 'tabs.withdrawals',
    value: 'withdrawals',
    isDisable: false,
  },
  {
    label: 'Fiat',
    value: 'fiat',
    isDisable: false,
  },
];
// export const paymentsTransactionsStatus = ['Pending', 'Confirming', 'Expired', 'Completed', 'Rejected', 'Delayed']
export const paymentsTransactionsStatus = [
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
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'tables.paymentAmount',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'tables.receiveAmount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'tables.outcomeAmount',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'tables.status',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '7',
    label: 'global.action',
    textAlign: 'center',
  },
];

export const paymentsListHeaderTableMobile: IHeaderCell[] = [
  { id: 'reference', label: 'global.reference', textAlign: 'center' },
  { id: 'amount', label: 'tables.paymentAmount', textAlign: 'center' },
  { id: 'status', label: 'tables.status', textAlign: 'center' },
  { id: 'Created_at', label: 'global.createdAt', textAlign: 'center' },
  { id: 'action', label: 'global.action', textAlign: 'center' },
];
export const paymentsListHeaderTableMiniMobile: IHeaderCell[] = [
  { id: 'reference', label: 'global.reference', textAlign: 'center' },
  { id: 'amount', label: 'tables.paymentAmount', textAlign: 'center' },
  { id: 'status', label: 'tables.status', textAlign: 'center' },
  { id: 'action', label: 'global.action', textAlign: 'center' },
];

export const conversionsListHeaderTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'tables.amount',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'tables.convertedAmount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'tables.lastUpdate',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'global.status',
    textAlign: 'center',
  },
];
export const conversionsListHeaderTableMobile: IHeaderCell[] = [
  {
    id: 'ConvertedAmount',
    label: 'tables.convertedAmount',
    textAlign: 'center',
  },
  {
    id: 'CreatedAt',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: 'status',
    label: 'global.status',
    textAlign: 'center',
  },
];

export const withdrawalsListHeaderTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'global.amount',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'tables.address',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'tables.lastUpdate',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'global.status',
    textAlign: 'center',
  },
];
export const withdrawalsListHeaderTableMobile: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: 'global.amount',
    label: 'Amount',
    textAlign: 'center',
  },
  {
    id: 'created_at',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: 'status',
    label: 'global.status',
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
  amount: 'global.amount',
  created_at: 'global.createdAt',
  modified_at: 'tables.modifiedAt',
  received_amount: 'tables.receiveAmount',
  fee: 'transactions.fee',
  commission: 'footer.commission',
  outcome_amount: 'tables.outcomeAmount',
  rate: 'transactions.rate',
  address: 'tables.address',
  fixed_rate: 'invoiceTools.fixedRate',
  fee_paid_by_user: 'global.feePaidUser',
  commission_paid_by_user: 'global.commissionPaidUser',
  deposit_hash: 'transactions.depositHash',
  order_id: 'global.orderId',
  order_description: 'invoiceTools.orderDescriptions',
  reference: 'global.reference',
  country: 'country',
  status: 'global.status',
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
  resolved: '#09BA69',
  success: '#09BA69',
  completed: '#09BA69',
  finished: '#09BA69',
  approved: '#09BA69',
  approving: '#FBC132',
  created: '#FBC132',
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
