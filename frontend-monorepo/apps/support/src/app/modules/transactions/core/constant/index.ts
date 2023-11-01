export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'currency', textAlign: 'center'},
  {id: '2', label: 'amount', textAlign: 'center'},
  {id: '3', label: 'fee', textAlign: 'center'},
  {id: '4', label: 'created at', textAlign: 'center'},
  {id: '5', label: 'view', textAlign: 'center'},
];

export const headerTableMobile: IHeaderCell[] = [
  {id: '1', label: 'currency', textAlign: 'center'},
  {id: '3', label: 'amount', textAlign: 'center'},
  {id: '2', label: 'Created at', textAlign: 'center'},
  {id: '4', label: 'view', textAlign: 'center'},
];


export const moreList = [
  {
    label: 'Details',
    link: '/transactions/details/',
  },
];

export const level = [
  {value: '0', label: 'Level'},
  {value: '1', label: 'Level 1'},
];

export const listDetails = [
  {
    key: 'Order id',
    value: '35473032'
  },

  {
    key: 'Order description',
    value: 'Deposit'
  }
]
