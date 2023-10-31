export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: 'ID', label: 'First name', textAlign: 'center'},
  {id: 'email', label: 'Last name', textAlign: 'center'},
  {id: 'fullName', label: 'Email', textAlign: 'center'},
  {id: 'partnerStatus', label: 'Status', textAlign: 'center'},
  {id: 'partnerStatus1', label: 'Date joined', textAlign: 'center'},
  {id: 'partnerStatus2', label: 'View', textAlign: 'center'},
];

export const headerTableMobile: IHeaderCell[] = [
  {id: 'ID', label: 'First name', textAlign: 'center'},
  {id: 'email', label: 'Last name', textAlign: 'center'},
  {id: 'fullName', label: 'Email', textAlign: 'center'},
  {id: 'partnerStatus', label: 'View', textAlign: 'center'},
];

export const moreList = [
  {
    label: 'Details',
    link: '/users/details/',
  },
  {
    label: 'Shops',
    link: '/shops',
  },
  {
    label: 'Sessions',
    link: '/sessions',
  }
];

export const level = [
  {value: '0', label: 'New'},
  {value: '1', label: 'Created'},
  {value: '2', label: 'Pending'},
  {value: '3', label: 'Accepting'},
  {value: '4', label: 'Rejected'},
];
