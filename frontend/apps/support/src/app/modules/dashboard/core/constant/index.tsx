export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
}

export const headerTable: IHeaderCell[] = [
  { id: '1', label: 'Name', textAlign: 'center' },
  { id: '2', label: 'Balance', textAlign: 'center' },
  { id: '3', label: 'Active', textAlign: 'center' },
  { id: '4', label: 'Created At', textAlign: 'center' },
];

export const headerTableRange: IHeaderCell[] = [
  { id: '1', label: 'Network', textAlign: 'left' },
  { id: '2', label: 'Network fee', textAlign: 'left' },
  { id: '3', label: 'Network fee percentage', textAlign: 'left' },
];
