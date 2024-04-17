import {ReactNode} from 'react';

export type WithChildren = {
    children?: ReactNode
}
interface IPermission {
  blockchain_txs: string,
  currencies: string,
  dashboard: string,
  ips: string,
  sessions: string,
  shops: string,
  txs: string,
  users: string,
  wallets: string,
  [key: string]: string;
}


export interface IProfile {
  id: string,
  first_name: string,
  last_name: string,
  email: string,
  phone: string,
  telegram_link: string,
  permissions: IPermission,
}

export interface INavItem {
  path: string,
  icon: string,
  permissionField?: string,
  title: string
}
