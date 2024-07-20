export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '2', label: 'Network', textAlign: 'center'},
  {id: '3', label: 'Price', textAlign: 'center'},
  {id: '4', label: 'Network fee', textAlign: 'center'},
  {id: '5', label: 'Created At', textAlign: 'center'},
  {id: '6', label: 'View', textAlign: 'center'},
];

export const headerTableMobile: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '2', label: 'Network fee', textAlign: 'center'},
  {id: '3', label: 'Created At', textAlign: 'center'},
  {id: '4', label: 'View', textAlign: 'center'},
];
