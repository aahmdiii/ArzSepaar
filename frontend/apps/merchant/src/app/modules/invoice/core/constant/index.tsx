import { IHeaderCell } from '@merchant/core/models/TableModel';
import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import React, { ReactNode } from 'react';
import { ITitles } from '@merchant/app/modules/invoice/core/model';
import { IColorStatus } from '@merchant/app/modules/transactions/core/model';

export const headerInvoiceTableTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'left',
  },
  {
    id: '2',
    label: 'global.orderId',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'global.amount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.invoiceLink',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'global.action',
    textAlign: 'center',
  },
];
export const headerInvoiceTableTableMobile: IHeaderCell[] = [
  {
    id: 'reference',
    label: 'global.reference',
    textAlign: 'left',
  },
  {
    id: 'amount',
    label: 'global.amount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.invoiceLink',
    textAlign: 'center',
  },
  {
    id: 'action',
    label: 'global.action',
    textAlign: 'center',
  },
];

export interface IRows {
  currency: string;
  icon: ReactNode;
  sum: string | number;
}

export const rows: IRows[] = [
  {
    currency: 'BTC',
    icon: <BtcIcon />,
    sum: '10',
  },
  {
    currency: 'Eth',
    icon: <EthIcon />,
    sum: '10',
  },
];

export interface IListTabsItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export const listTabsItem: IListTabsItem[] = [
  {
    label: 'global.invoices',
    value: 'invoices',
    isDisable: false,
  },
  {
    label: 'donation.title',
    value: 'donations',
    isDisable: false,
  },
  {
    label: 'tabs.subscriptions',
    value: 'subscriptions',
    isDisable: false,
  },
  {
    label: 'posPage.posTerminals',
    value: 'pos-terminals',
    isDisable: false,
  },
  {
    label: 'massWithdrawal.title',
    value: 'mass-withdrawals',
    isDisable: false,
  },
];

export const fieldOrder = [
  'reference',
  'order_id',
  'order_description',
  'amount',
  'created_at',
  'modified_at',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];

export const titles: ITitles = {
  amount: 'global.amount',
  created_at: 'global.createdAt',
  modified_at: 'invoiceTools.updatedAt',
  fixed_rate: 'invoiceTools.fixedRate',
  fee_paid_by_user: 'invoiceTools.feePaidUser',
  commission_paid_by_user: 'invoiceTools.commissionPaidUser',
  order_id: 'global.orderId',
  order_description: 'invoiceTools.orderDescriptions',
  reference: 'global.reference',
};

export const excelTemplate = [
  ['Currency', 'Address', 'Memo', 'Amount'],
  ['USDTTRC20', 'TUivsSe6HwsRShfvNscryGkyVDSbr3NVG4', '715270187', '2728.02'],
];


export const dataHeaderTableMassPayout: IHeaderCell[] = [
  {
    id: 'currency',
    label: 'global.headerCurrency',
    textAlign: 'left',
  },
  {
    id: 'address',
    label: 'tables.address',
    textAlign: 'left',
  },
  {
    id: 'memo',
    label: 'massWithdrawal.memo',
    textAlign: 'left',
  },
  {
    id: 'amount',
    label: 'global.amount',
    textAlign: 'right',
  },
];
export const dataHeaderTableCreateSubscription: IHeaderCell[] = [
  {
    id: 'email',
    label: 'global.email',
    textAlign: 'left',
  },
];

export const headerTableDonationLink: IHeaderCell[] = [
  { id: '1', label: 'global.reference', textAlign: 'center' },
  { id: '7', label: 'global.status', textAlign: 'center' },
  { id: '5', label: 'donation.link', textAlign: 'center' },
  { id: '2', label: 'donation.views', textAlign: 'center' },
  { id: '3', label: 'global.Transactions', textAlign: 'center' },
  { id: '6', label: 'global.createdAt', textAlign: 'center' },
  { id: '4', label: 'global.action', textAlign: 'center' },
];

export const headerTableDonationLinkMiniMobile: IHeaderCell[] = [
  { id: '6', label: 'global.reference', textAlign: 'center' },
  { id: '7', label: 'global.status', textAlign: 'center' },
  { id: '1', label: 'donation.link', textAlign: 'center' },
  { id: '4', label: 'global.action', textAlign: 'center' },
];

export const headerMassWithdrawalTableTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'massWithdrawal.totalPayed',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'subscription.users',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'global.status',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.action',
    textAlign: 'center',
  },
];

export const itemListLabelMassWithdrawal = [
  {
    label: 'global.reference',
  },
  {
    label: 'global.createdAt',
  },
  {
    label: 'tables.modifiedAt',
  },
];

export const headerListMassWithdrawal: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'global.headerCurrency',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.status',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'global.amount',
    textAlign: 'center',
  },
];

export const colorStatus: IColorStatus = {
  accepting: '#09BA69',
  success: '#09BA69',
  completed: '#09BA69',
  finished: '#09BA69',
  approving: '#FBC132',
  active: '#ff2121',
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
