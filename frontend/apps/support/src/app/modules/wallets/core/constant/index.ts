export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
}

export const headerTableWallet: IHeaderCell[] = [
  { id: '1', label: 'Address', textAlign: 'center' },
  { id: '4', label: 'currency', textAlign: 'center' },
  { id: '3', label: 'Created at', textAlign: 'center' },
];

