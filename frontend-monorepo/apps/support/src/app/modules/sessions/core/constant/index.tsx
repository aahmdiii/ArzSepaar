export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}
export const headerTable:IHeaderCell[] = [
  {id: '1', label: 'Date', textAlign: 'center'},
  {id: '2', label: 'IP', textAlign: 'center'},
  {id: '3', label: 'Location', textAlign: 'center'},
  {id: '4', label: 'Status', textAlign: 'center'},
];

export const headerTableMobile:IHeaderCell[] = [
  {id: '1', label: 'Date', textAlign: 'center'},
  {id: '2', label: 'IP', textAlign: 'center'},
  {id: '4', label: 'Status', textAlign: 'center'},
];

export const list = [
  {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
  }
]
