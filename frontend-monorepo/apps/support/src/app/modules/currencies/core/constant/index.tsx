export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '1', label: 'Network', textAlign: 'center'},
  {id: '1', label: 'Price', textAlign: 'center'},
  {id: '2', label: 'Fee', textAlign: 'center'},
  {id: '3', label: 'Disable', textAlign: 'center'},
  {id: '3', label: 'View', textAlign: 'center'},
];

export const headerTableMobile: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '2', label: 'Fee', textAlign: 'center'},
  {id: '3', label: 'Disable', textAlign: 'center'},
  {id: '3', label: 'View', textAlign: 'center'},
];

export const moreList = [
  {
    label: 'Details',
    link: '/currencies/details/',
  },
];
