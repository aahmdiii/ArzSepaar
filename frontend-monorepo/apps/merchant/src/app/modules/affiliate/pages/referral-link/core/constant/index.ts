import {IHeaderCell} from '@merchant/src/core/models/TableModel';
import {IReferralTableRow} from '../model/index';

export const headerTableSecurity:IHeaderCell[] = [
  {
    id: '1',
    label: 'Name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Page',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Link',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Earnings',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Action',
    textAlign: 'center',
  },
];
export const referralTable:IReferralTableRow[] = [
  {
    name: 'name',
    page: 'page',
    link: 'link',
    earnings: 'earnings',
  },
];

export const optionData = [
  {
    label: 'Website',
    value: '1'
  },
  {
    label: 'Registration Page',
    value: '2'
  }
]
