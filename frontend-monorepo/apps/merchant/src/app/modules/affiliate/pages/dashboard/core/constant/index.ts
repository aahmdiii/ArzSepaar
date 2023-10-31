import {
  IReferralTable,
  IRows,
  IWithdrawalHistory
} from '@merchant/app/modules/affiliate/pages/dashboard/core/model';
import {IListTabsItem} from '@merchant/core/models';
import {IHeaderCell} from '@merchant/core/models/TableModel';


export const listTabsItemAffiliateTab:IListTabsItem[] = [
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
export const tabTableReferral:IListTabsItem[] = [
  {
    label: 'Dashboard',
    value: 'income',
    isDisable: false,
  },
  {
    label: 'Referral Links',
    value: 'referral',
    isDisable: false,
  },
  {
    label: 'Withdrawal History',
    value: 'withdrawal-history',
    isDisable: false,
  },
];

export const withdrawalTable:IWithdrawalHistory[] = [
  {
    reference__icontains: '2023-10-12',
    amount: '222222',
    address: '10',
    createAt: 'email',
    lastUpdate: 'stri',
    status: 'true'
  },
];

export const incomeListHeaderTable:IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'left',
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

export const incomeListItems:IRows[] = [
  {
    reference__icontains: '2023-10-12',
    amount: '222222',
    date: '10',
    email: 'email',
  },
];

export const headerTableWithdrawalHistory:IHeaderCell[] = [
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


export   const selectOptions = [
  {
    label: 'currency',
    value: 'currency1'
  },
  {
    label: 'currency',
    value: 'name'
  },
];


export const referralTable:IReferralTable[] = [
  {
    level: '2023-10-12',
    email: '222222',
    transaction: '10',
    amount: 'email',
  },
];

export const referralTableHeader:IHeaderCell[] = [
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
