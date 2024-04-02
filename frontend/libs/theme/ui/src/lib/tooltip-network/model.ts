interface IData {
  amount: number;
  percentage: number;
  currency_name: string;
}

export interface ITooltipDivider {
  data: IData[];
  index: number;
}

export interface CoinInfo {
  color: string;
  img: string;
}


export interface IToolTip extends ITooltipDivider{
  currencyList: Record<string, CoinInfo>
}
