import {ReactNode} from 'react';

export interface ICurrencyCard {
  currencyIcon: ReactNode,
  currencyName: string,
  activeCoin: boolean
}

export interface IWidgetCoinSetting {
  title: string,
  currencyList: ICurrencyCard[],
  activeSwitch: boolean,
  activeCoinCategory: boolean
}
