
export interface IData {
  currency_name: string;
  amount: number;
  percentage: number;
}

export interface IPercent {
  currencyName: string;
  percentage?: number;
}

export interface CoinInfo {
  color: string;
  img: string;
}


export interface ICurrencyList{
  currencyList: Record<string, CoinInfo>
}


export interface IMultiPercentage extends ICurrencyList{
  data?: IData[];
}
