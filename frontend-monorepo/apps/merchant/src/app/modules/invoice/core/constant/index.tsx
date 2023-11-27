import { IHeaderCell } from '@merchant/core/models/TableModel';
import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import React, { ReactNode } from 'react';
import { ITitles } from '@merchant/app/modules/invoice/core/model';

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
    id: 'createdAt',
    label: 'global.createdAt',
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
    label: 'Invoice Links',
    value: 'invoice',
    isDisable: false,
  },
  {
    label: 'Donations',
    value: 'donations',
    isDisable: false,
  },
  {
    label: 'Subscriptions',
    value: 'subscriptions',
    isDisable: false,
  },
  {
    label: 'POS Terminal link',
    value: 'pos-terminal',
    isDisable: false,
  },
  {
    label: 'Mass Withdraw',
    value: 'mass-withdraw',
    isDisable: false,
  },
];

export const fieldOrder = [
  'reference',
  'id',
  'order_id',
  'order_description',
  'standard_amount',
  'created_at',
  'modified_at',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];

export const titles: ITitles = {
  id: 'Payment Id',
  standard_amount: 'Original Price',
  created_at: 'Created At',
  modified_at: 'Updated At',
  fixed_rate: 'Fixed Rate',
  fee_paid_by_user: 'Fee Paid User',
  commission_paid_by_user: 'Commission Paid User',
  order_id: 'Order id',
  order_description: 'Order Descriptions',
  reference: 'Invoice Reference',
};

export const excelTemplate = [
  ['Currency', 'Address', 'Memo', 'Amount'],
  ['USDTTRC20', 'TUivsSe6HwsRShfvNscryGkyVDSbr3NVG4', '715270187', '2728.02'],
];

export const excelTemplateCreateSubscription = [
  ['Email'],
  ['template@gamil.com'],
];

export const dataHeaderTableMassPayout: IHeaderCell[] = [
  {
    id: 'currency',
    label: 'Currency',
    textAlign: 'left',
  },
  {
    id: 'address',
    label: 'Address',
    textAlign: 'left',
  },
  {
    id: 'memo',
    label: 'Memo',
    textAlign: 'left',
  },
  {
    id: 'amount',
    label: 'Amount',
    textAlign: 'right',
  },
];
export const dataHeaderTableCreateSubscription: IHeaderCell[] = [
  {
    id: 'email',
    label: 'Email',
    textAlign: 'left',
  },
];

export const headerTableDonationLink: IHeaderCell[] = [
  { id: '1', label: 'Link', textAlign: 'left' },
  { id: '2', label: 'Views', textAlign: 'center' },
  { id: '3', label: 'Transactions', textAlign: 'center' },
  { id: '4', label: 'Action', textAlign: 'center' },
];

export const headerTableDonationLinkMiniMobile: IHeaderCell[] = [
  { id: '1', label: 'Link', textAlign: 'left' },
  { id: '4', label: 'Action', textAlign: 'center' },
];

export const headerMassWithdrawalTableTable: IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'invoiceTools.massPayOut.totalPayed',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'analytics.subscription.users',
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
    label: 'tables.reference',
  },
  {
    label: 'tables.createdAt',
  },
  {
    label: 'tables.modifiedAt',
  },
];

export const headerListMassWithdrawal: IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Currency',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Amount',
    textAlign: 'center',
  },
];
