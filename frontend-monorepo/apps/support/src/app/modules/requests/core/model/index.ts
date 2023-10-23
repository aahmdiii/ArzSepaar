import {ReactNode} from 'react';

export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}
export interface IGridSection {
  children: ReactNode,
}

export interface IListConversion {
  listConversion: any,
}

export interface IListWithdrawal {
  listWithdrawal: any,
}
