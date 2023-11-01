import {IListTabsItem} from '../model';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const listTabsItem: IListTabsItem[] = [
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
  {
    label: 'Payments',
    value: 'payments',
    isDisable: false,
  }
];

export const headerTableConversion: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount from', textAlign: 'center'},
  {id: '3', label: 'Amount to', textAlign: 'center'},
  {id: '4', label: 'Created at', textAlign: 'center'},
  {id: '5', label: 'Status', textAlign: 'center'},
];

export const headerTableMobileConversion: IHeaderCell[] = [
  {id: '1', label: 'Amount from', textAlign: 'center'},
  {id: '2', label: 'Amount to', textAlign: 'center'},
  {id: '3', label: 'Status', textAlign: 'center'},
];

export const headerTableWithdrawal: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
  {id: '4', label: 'Created at', textAlign: 'center'},
  {id: '5', label: 'Status', textAlign: 'center'},
];

export const headerTableMobileWithdrawal: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
];

export const headerTablePayment: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '4', label: 'Currency', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
  {id: '5', label: 'Created at', textAlign: 'center'},
  {id: '6', label: 'Status', textAlign: 'center'},
];

export const headerTableMobilePayment: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Status', textAlign: 'center'},
];

export const level = [
  {value: '0', label: 'Level'},
  {value: '1', label: 'Level 1'},
];
