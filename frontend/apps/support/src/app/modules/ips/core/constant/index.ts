export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
}

export const headerTableIPs: IHeaderCell[] = [
  { id: '1', label: 'Address', textAlign: 'center' },
  { id: '2', label: 'Status', textAlign: 'center' },
  { id: '5', label: 'Shop name', textAlign: 'center' },
  { id: '4', label: 'Created At', textAlign: 'center' },
  { id: '3', label: 'Action', textAlign: 'center' },
];

export const status = [
  { value: '', label: 'All Status' },
  { value: 'APPROVING', label: 'Approving' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'DISAPPROVED', label: 'Disapproved' },
];
