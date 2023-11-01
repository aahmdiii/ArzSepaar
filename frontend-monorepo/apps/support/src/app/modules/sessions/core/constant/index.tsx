export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'ip address', textAlign: 'center'},
  {id: '2', label: 'created at', textAlign: 'center'},
];
