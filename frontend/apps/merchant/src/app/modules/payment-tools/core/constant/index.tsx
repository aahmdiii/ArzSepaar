import { IHeaderCell } from '@merchant/core/models/TableModel';
import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import React, { ReactNode } from 'react';
import { ITitles } from '@merchant/app/modules/payment-tools/core/model';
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
    id: 'modified_at',
    label: "Modified at",
    textAlign: 'center'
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
export const headerFiatTableTable: IHeaderCell[] = [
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
    label: 'Fiat Link',
    textAlign: 'center',
  },
  {
    id: 'modified_at',
    label: "Modified at",
    textAlign: 'center'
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
export const headerFiatTableTableMobile: IHeaderCell[] = [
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
    label: 'Fiat Link',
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

export interface IListTabsItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export const listTabsItem: IListTabsItem[] = [
  {
    label: 'global.invoices',
    value: '',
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
  {
    label: 'Fiat',
    value: 'fiat',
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
  {
    currency:'USDTTRC20',
    address: 'TUivsSe6HwsRShfvNscryGkyVDSbr3NVG4',
    memo: '715270187',
    amount: '2728.02',
  },
];

export const columnsExcel= [
  {
    header: "Currency",
    key: "currency",
    width: 20,
  },
  {
    header: "Address",
    key: "address",
    width: 100,
  },
  {
    header: "Memo",
    key: "memo",
    width: 40,
  },
  {
    header: "Amount",
    key: "amount",
    width: 20,
  },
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
