import {IListTabsItem} from '@merchant/core/models';
import {IHeaderCell} from '@merchant/core/models/TableModel';

export const tabTableReferral: IListTabsItem[] = [
  {
    label: 'tabs.incomes',
    value: 'income',
    isDisable: false,
  },
  {
    label: 'tabs.referrals',
    value: 'referral',
    isDisable: false,
  },
  {
    label: 'tabs.withdrawalHistory',
    value: 'withdrawal-history',
    isDisable: false,
  },
];

export const incomeListHeaderTable: IHeaderCell[] = [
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
    label: 'global.date',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.email',
    textAlign: 'center',
  },
];

export const headerTableWithdrawalHistory: IHeaderCell[] = [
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

export const headerMobileTableWithdrawalHistory: IHeaderCell[] = [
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
    label: 'global.createdAt',
    textAlign: 'center',
  },
];


export const referralTableHeader: IHeaderCell[] = [
  {
    id: '1',
    label: 'affiliate.dashboard.level',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'global.email',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'tables.finishTransaction',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.amount',
    textAlign: 'center',
  },
];
