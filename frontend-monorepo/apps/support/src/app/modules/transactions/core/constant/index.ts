export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
}

export const headerTable: IHeaderCell[] = [
  { id: '1', label: 'Currency', textAlign: 'center' },
  { id: '2', label: 'Amount', textAlign: 'center' },
  { id: '3', label: 'Fee', textAlign: 'center' },
  { id: '4', label: 'Type', textAlign: 'center' },
  { id: '5', label: 'Created At', textAlign: 'center' },
  { id: '6', label: 'View', textAlign: 'center' },
];

export const headerTableMobile: IHeaderCell[] = [
  { id: '1', label: 'Currency', textAlign: 'center' },
  { id: '3', label: 'Amount', textAlign: 'center' },
  { id: '2', label: 'Created at', textAlign: 'center' },
  { id: '4', label: 'View', textAlign: 'center' },
];

export const type = [
  { value: '', label: 'All type' },
  { value: 'DEPOSIT', label: 'Deposit' },
  { value: 'DELEGATE', label: 'Delegate' },
  { value: 'COLLECT', label: 'Collect' },
  { value: 'RECLAIM', label: 'Reclaim' },
  { value: 'MANUAL_COLLECT', label: 'Manual Transfer' },
  { value: 'WITHDRAW', label: 'Withdraw' },
  { value: 'MANUAL_WITHDRAW', label: 'Manual Withdraw' },
  { value: 'BINANCE_WITHDRAW', label: 'Binance Withdraw' },
];
