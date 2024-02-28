import {IRows, IShopWallets} from '../model';
import {IHeaderCell} from '@merchant/core/models/TableModel';

export const headerPayoutWallet = [
  {
    id: '1',
    label: 'tables.currency',
    textAlign: 'left',
  },
  {
    id: '2',
    label: 'tables.address',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.action',
    textAlign: 'right',
  },
]

export const headerTableIpsOfSecurity = [
  {
    id: 'address',
    label: 'tables.address',
    textAlign: 'left'
  },
  {
    id: 'status',
    label: 'global.status',
    textAlign: 'center'
  },
  {
    id: 'created_at',
    label: 'global.createdAt',
    textAlign: 'center'
  },
  {
    id: 'action',
    label: 'global.action',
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

export const headerTableMobile:IHeaderCell[] = [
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
    id: '4',
    label: 'global.status',
    textAlign: 'center',
  },
];

export interface ITablePayoutWallets {
  payoutWalletsList: IShopWallets[],
  count: number,
  isLoading: boolean,
  deleteAction: (id:string) => void;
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
