import {IRows} from '@merchant/src/app/modules/account/pages/security/model';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTableSecurity:IHeaderCell[] = [
  {
    id: '1',
    label: 'global.date',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'account.security.ip',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'account.security.location',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.status',
    textAlign: 'center',
  },
];

export const latestSessions:IRows[] = [
  {
    date: '2023-10-12',
    Ip: '222222',
    location: '10',
    status: true,
    statusMessage: 'Success Login',
  },
  {
    date: '2023-10-12',
    Ip: '1111001',
    location: '10',
    status: false,
    statusMessage: 'Unsuccessful Login',
  },
];
