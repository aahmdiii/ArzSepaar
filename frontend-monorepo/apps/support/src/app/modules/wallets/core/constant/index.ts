export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
}

export const headerTableWallet: IHeaderCell[] = [
  { id: '1', label: 'Address', textAlign: 'center' },
  { id: '2', label: 'Status', textAlign: 'center' },
  { id: '3', label: 'Created_at', textAlign: 'center' },
  { id: '4', label: 'Action', textAlign: 'center' },
];

export const status = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];
