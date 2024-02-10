export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
}

export const headerTable: IHeaderCell[] = [
  { id: 'ID', label: 'First name', textAlign: 'center' },
  { id: 'email', label: 'Last name', textAlign: 'center' },
  { id: 'fullName', label: 'Email', textAlign: 'center' },
  { id: 'partnerStatus', label: 'Status', textAlign: 'center' },
  { id: 'partnerStatus1', label: 'Date joined', textAlign: 'center' },
  { id: 'partnerStatus2', label: 'View', textAlign: 'center' },
];

export const headerTableMobile: IHeaderCell[] = [
  { id: 'ID', label: 'First name', textAlign: 'center' },
  { id: 'email', label: 'Last name', textAlign: 'center' },
  { id: 'fullName', label: 'Email', textAlign: 'center' },
  { id: 'partnerStatus', label: 'View', textAlign: 'center' },
];

export const status = [
  { value: '', label: 'All status' },
  { value: 'NEW', label: 'New' },
  { value: 'CREATED', label: 'Created' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'DISAPPROVED', label: 'Disapproved' },
];
