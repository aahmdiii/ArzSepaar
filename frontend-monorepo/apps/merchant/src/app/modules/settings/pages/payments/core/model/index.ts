import {ReactNode} from 'react';


export interface ITableCommissionTableCell {
  currencyName: string,
  currencyLogo: ReactNode,
  serviceCommission: boolean
  networkCommission: boolean
}


export interface ISelectBoxCard {
  title: string,
  optionsSelect: Array<object>,
  callback: (event: string) => void,
  description: string
}
