export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}
export const headerTable:IHeaderCell[] = [
  {id: '1', label: 'Transaction ID', textAlign: 'center'},
  {id: '2', label: 'Created at', textAlign: 'center'},
  {id: '3', label: 'Store ID', textAlign: 'center'},
  {id: '4', label: 'Type', textAlign: 'center'},
  {id: '5', label: 'Original price', textAlign: 'center'},
  {id: '6', label: 'Amount sent', textAlign: 'center'},
  {id: '7', label: 'Amount received', textAlign: 'center'},
  {id: '8', label: 'Status', textAlign: 'center'},
  {id: '9', label: 'View', textAlign: 'center'},
];

export const headerTableMiniMobile:IHeaderCell[] = [
  {id: '1', label: 'Transaction ID', textAlign: 'center'},
  {id: '2', label: 'Created at', textAlign: 'center'},
  {id: '3', label: 'Store ID', textAlign: 'center'},
  {id: '4', label: 'Type', textAlign: 'center'},
  {id: '5', label: 'Original price', textAlign: 'center'},
  {id: '9', label: 'View', textAlign: 'center'},
];


export const headerTableMobile:IHeaderCell[] = [
  {id: '1', label: 'Transaction ID', textAlign: 'center'},
  {id: '2', label: 'Created at', textAlign: 'center'},
  {id: '3', label: 'Store ID', textAlign: 'center'},
  {id: '9', label: 'View', textAlign: 'center'},
];


export const moreList = [
  {
    label: 'Details',
    link: '/transactions/details',
  },
];

export const list = [
  {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    e: 'e',
    f: 'f',
    g: 'g',
    h: 'h',
  }
]

export const level = [
  {value: '0', label: 'Level'},
  {value: '1', label: 'Level 1'},
];

export const listDetails = [
  {
    key: 'Order id',
    value: '35473032'
  },

  {
    key: 'Order description',
    value: 'Deposit'
  }
]
