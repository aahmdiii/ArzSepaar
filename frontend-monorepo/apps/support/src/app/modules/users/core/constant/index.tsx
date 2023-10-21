export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}
export const headerTable:IHeaderCell[] = [
  {id: 'ID', label: 'ID', textAlign: 'center'},
  {id: 'email', label: 'Email', textAlign: 'center'},
  {id: 'fullName', label: 'Full name', textAlign: 'center'},
  {id: 'partnerStatus', label: 'Partner status', textAlign: 'center'},
  {id: 'partnerStatus', label: 'View', textAlign: 'center'},
];

export const headerTableMobile:IHeaderCell[] = [
  {id: 'ID', label: 'ID', textAlign: 'center'},
  {id: 'email', label: 'Email', textAlign: 'center'},
  {id: 'fullName', label: 'Full name', textAlign: 'center'},
  {id: 'partnerStatus', label: 'View', textAlign: 'center'},
];

export const moreList = [
  {
    label: 'Shops',
    link: '/shops',
  },
  {
    label: 'Sessions',
    link: '/wallet',
  }
];
