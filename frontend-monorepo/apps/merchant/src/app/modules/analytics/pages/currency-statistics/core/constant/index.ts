import {IHeaderCell} from '@merchant/src/core/models/TableModel';

export const percentList = [
  {
    currency: 'BNB',
    percentage: 10,
  }
]

export const headerList:IHeaderCell[] = [
  {
    id: '1',
    label: 'Currency',
    textAlign: 'left'
  },
  {
    id: '2',
    label: 'Percent',
    textAlign: 'left'
  },
  {
    id: '3',
    label: 'Sum',
    textAlign: 'right'
  },
];
export const itemListTable = [
  {
    currency: 'BNB',
    percent: 15,
    sum: '40'
  },
  {
    currency: 'BCH',
    percent: 50,
    sum: '85'
  },
]
