import {ITableCommissionTableCell} from '@merchant/app/modules/settings/pages/payments/core/model';
import {ReactNode} from 'react';
import {ICurrenciesItem} from '@merchant/core/models';
import {BoxProps} from '@mui/material/Box';
import {ButtonProps} from '@mui/material';


export interface IPayloadUpdateShop {
  underpaid_threshold?: string,
  overpaid_threshold?: string,
  auto_convert_currency?: string,
  auto_convert?: boolean,
  popular_enabled?: boolean,
  stable_enabled?: boolean,
  other_enabled?: boolean
}
export interface IUpdateShop {
  id: string,
  payload: IPayloadUpdateShop
}

export interface ITableCommission {
  isNetworkLoading: boolean,
  isServiceLoading: boolean,
  isLoadingTable: boolean,
  changeServiceVal: (itemCommission: ITableCommissionTableCell, val: boolean | string) => void,
  changeNetworkVal: (itemCommission: ITableCommissionTableCell, val: boolean | string) => void,
  currenciesList: ITableCommissionTableCell[],
  disableChange: boolean
}


export interface ICurrencyItemBox {
  currencyTitle: string,
  currencyLabel:string
}

export interface IMainPage {
  callback: () => void,
  autoConvertSwitchValue: boolean
  setAutoConvertSwitchValue: (event: boolean) => void,
  currencyList: ICurrenciesItem[],
  autoConvertCurrencyName?: string,
  disableChange: boolean
}

export interface ITableCurrency {
  listCurrency: ICurrenciesItem[],
  changeAutoConvertStatus: (event: boolean, row:ICurrenciesItem) => void
}

// duplicate interface
export interface IOptionSelect {
  label: string,
  value: string
}

export interface ICurrencyCard {
  currencyItem: ICurrenciesItem,
  callbackCoin: (event: ICurrenciesItem) => void,
  disableChange: boolean
}

export interface IWidgetCoinSetting {
  title: string,
  currencyList: ICurrenciesItem[],
  activeCoinCategory: boolean,
  callbackCoin: (event: ICurrenciesItem) => void,
  isLoading: boolean,
  disableChange: boolean,
  setActiveCoinCategory: (value: boolean) => void;
}

export interface ICurrencyBox extends BoxProps {
  activeCurrency?: boolean,
  activeCoinCategory?: boolean
}
export interface ICurrencyButton extends ButtonProps {
  activeCurrency?: boolean,
  activeCoinCategory?: boolean
}
