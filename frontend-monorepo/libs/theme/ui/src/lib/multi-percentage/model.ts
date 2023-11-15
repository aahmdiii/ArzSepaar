export interface IData {
  currency_name?: string,
  amount?: number,
  percentage?: number,
}

export interface IPercent {
  currencyName: string;
  percentage: number;
}

export interface IMultiPercentage {
  data: IData[];
}

