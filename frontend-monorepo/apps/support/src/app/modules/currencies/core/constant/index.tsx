export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}
export const headerTable:IHeaderCell[] = [
  {id: '1', label: 'name', textAlign: 'center'},
  {id: '2', label: 'date', textAlign: 'center'},
  {id: '3', label: 'view', textAlign: 'center'},
];

export const headerTableMobile:IHeaderCell[] = [
  {id: '1', label: 'name', textAlign: 'center'},
  {id: '2', label: 'date', textAlign: 'center'},
  {id: '3', label: 'view', textAlign: 'center'},
];

export const list = [
  {
    a: 'a',
    b: 'b',
  }
]

export const moreList = [
  {
    label: 'Details',
    link: '/currencies/details',
  },
];
