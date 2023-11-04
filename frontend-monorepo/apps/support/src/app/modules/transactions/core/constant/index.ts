export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'currency', textAlign: 'center'},
  {id: '2', label: 'amount', textAlign: 'center'},
  {id: '3', label: 'fee', textAlign: 'center'},
  {id: '4', label: 'type', textAlign: 'center'},
  {id: '5', label: 'created at', textAlign: 'center'},
  {id: '6', label: 'view', textAlign: 'center'},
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

export const type = [
  {value: '', label: 'All type'},
  {value: '1', label: 'Deposit'},
  {value: '2', label: 'Loan'},
  {value: '3', label: 'Transfer'},
  {value: '4', label: 'Repay'},
  {value: '5', label: 'Manual Transfer'},
  {value: '6', label: 'Withdraw'},
  {value: '7', label: 'Manual Withdraw'},
  {value: '8', label: 'Binance Withdraw'},
  {value: '9', label: 'Multiple Deposit'},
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
