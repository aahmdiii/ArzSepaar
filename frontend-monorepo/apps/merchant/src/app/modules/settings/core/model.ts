import {ITableCommissionTableCell} from '@merchant/app/modules/settings/pages/payments/core/model';

export interface IUpdateShop {
  id: string,
  payload: {
    underpaid_threshold?: string,
    overpaid_threshold?: string,
    auto_convert_currency?: string,
    auto_convert?: boolean
  }
}

export interface ITableCommission {
  isNetworkLoading: boolean,
  isServiceLoading: boolean,
  isLoadingTable: boolean,
  changeServiceVal: (itemCommission: ITableCommissionTableCell, val: boolean | string) => void,
  changeNetworkVal: (itemCommission: ITableCommissionTableCell, val: boolean | string) => void,
  currenciesList: ITableCommissionTableCell[],
}
