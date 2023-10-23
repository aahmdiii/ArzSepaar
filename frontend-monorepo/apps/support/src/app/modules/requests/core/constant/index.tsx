export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}
export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}

export const listTabsItem:IListTabsItem[] = [
  {
    label: 'Conversions',
    value: 'conversions',
    isDisable: false,
  },
  {
    label: 'Withdrawals',
    value: 'withdrawals',
    isDisable: false,
  }
];

export const headerTableConversion:IHeaderCell[] = [
  {id: '1', label: 'Conversion id', textAlign: 'center'},
  {id: '2', label: 'Amount from', textAlign: 'center'},
  {id: '3', label: 'Amount to', textAlign: 'center'},
  {id: '4', label: 'Created at', textAlign: 'center'},
  {id: '5', label: 'Last updated at', textAlign: 'center'},
  {id: '6', label: 'Status', textAlign: 'center'},
];

export const headerTableMobileConversion:IHeaderCell[] = [
  {id: '1', label: 'Amount from', textAlign: 'center'},
  {id: '2', label: 'Amount to', textAlign: 'center'},
  {id: '3', label: 'Status', textAlign: 'center'},
];

export const listConversion = [
  {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    e: 'e',
    f: 'f'
  }
]

export const headerTableWithdrawal:IHeaderCell[] = [
  {id: '1', label: 'Withdrawal id', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
  {id: '4', label: 'Created at', textAlign: 'center'},
  {id: '5', label: 'Last updated at', textAlign: 'center'},
  {id: '6', label: 'Status', textAlign: 'center'},
];

export const headerTableMobileWithdrawal:IHeaderCell[] = [
  {id: '1', label: 'Withdrawal id', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
];

export const listWithdrawal = [
  {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    e: 'e',
    f: 'f'
  }
]
