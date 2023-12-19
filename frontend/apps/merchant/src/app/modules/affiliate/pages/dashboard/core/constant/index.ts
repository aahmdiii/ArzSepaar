import {
  IRows,
  IWithdrawalHistory
} from '@merchant/app/modules/affiliate/pages/dashboard/core/model';
import {IListTabsItem} from '@merchant/core/models';
import {IHeaderCell} from '@merchant/core/models/TableModel';


export const listTabsItemAffiliateTab: IListTabsItem[] = [
  {
    label: 'Dashboard',
    value: 'dashboard',
    isDisable: false,
  },
  {
    label: 'Referral Links',
    value: 'referral',
    isDisable: false,
  },
];
export const tabTableReferral: IListTabsItem[] = [
  {
    label: 'Incomes',
    value: 'income',
    isDisable: false,
  },
  {
    label: 'Referrals',
    value: 'referral',
    isDisable: false,
  },
  {
    label: 'Withdrawal History',
    value: 'withdrawal-history',
    isDisable: false,
  },
];

export const incomeListHeaderTable: IHeaderCell[] = [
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
    label: 'Date',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Email',
    textAlign: 'center',
  },
];

export const headerTableWithdrawalHistory: IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Amount  ',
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

export const headerMobileTableWithdrawalHistory: IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Amount  ',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Created at',
    textAlign: 'center',
  },
];


export const referralTableHeader: IHeaderCell[] = [
  {
    id: '1',
    label: 'Level',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Email',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Finished transactions',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Amount',
    textAlign: 'center',
  },
];
