import {ReactNode} from 'react';


export interface ICurrencyItemBox {
  currencyIcon: ReactNode,
  currencyTitle: string,
}

export interface IMainPage {
  callback: () => void
}
