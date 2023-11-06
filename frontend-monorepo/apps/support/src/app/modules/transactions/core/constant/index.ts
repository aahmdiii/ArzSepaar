export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'Currency', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Fee', textAlign: 'center'},
  {id: '4', label: 'Type', textAlign: 'center'},
  {id: '5', label: 'Created at', textAlign: 'center'},
  {id: '6', label: 'View', textAlign: 'center'},
];

export const headerTableMobile: IHeaderCell[] = [
  {id: '1', label: 'Currency', textAlign: 'center'},
  {id: '3', label: 'Amount', textAlign: 'center'},
  {id: '2', label: 'Created at', textAlign: 'center'},
  {id: '4', label: 'View', textAlign: 'center'},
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
