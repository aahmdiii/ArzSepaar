import {IRows, IShopWallets} from '../model';
import {IHeaderCell} from '@merchant/core/models/TableModel';

export const headerPayoutWallet = [
  {
    id: '1',
    label: 'Currency',
    textAlign: 'left',
  },
  {
    id: '2',
    label: 'Address',
    textAlign: 'left',
  },
  {
    id: '3',
    label: 'Status',
    textAlign: 'left',
  },
  {
    id: '4',
    label: 'Actions',
    textAlign: 'right',
  },
]

export const headerTableIpsOfSecurity = [
  {
    id: 'address',
    label: 'Address',
    textAlign: 'left'
  },
  {
    id: 'status',
    label: 'Status',
    textAlign: 'left'
  },
  {
    id: 'action',
    label: 'Action',
    textAlign: 'right'
  }
]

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

export interface ITablePayoutWallets {
  payoutWalletsList: IShopWallets[],
  count: number,
  isLoading: boolean,
  deleteAction: (id:string) => void
}

export interface IIpsItem {
  id: string,
  created_at: string,
  modified_at: string,
  shop: string,
  address: string,
  status: 'Pending' | 'Active' | 'Inactive'
}
export interface IIpsTable {
  count: number,
  ipsList: IIpsItem[],
  isLoading: boolean,
  deletedIps: (id:string) => void
}


export interface IIpSection {
  callbackCreateIp: () => void,
  count: number,
  ipsList: IIpsItem[],
  isLoading: boolean,
  deleteIps: (ipId: string) => void
}
