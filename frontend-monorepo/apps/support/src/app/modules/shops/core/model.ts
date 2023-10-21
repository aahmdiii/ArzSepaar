import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface IList {
  list: any,
}

export interface ILabelValue {
  label: string,
  value: string | number,
  color?: () => void,
  fontSize?: string,
}

export interface IListAPIKey {
  listAPIKey: any,
}

export interface IListWallet {
  listWallet: any,
}

export interface IListIPs {
  listIPs: any,
}
