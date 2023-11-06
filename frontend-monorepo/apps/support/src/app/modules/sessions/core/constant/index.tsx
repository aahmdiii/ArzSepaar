export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'IP address', textAlign: 'center'},
  {id: '2', label: 'Created At', textAlign: 'center'},
];
