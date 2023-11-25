export interface IData {
  name: string,
  amount: number,
  percentage: number,
}

export interface IPercent {
  currencyName: string;
  percentage?: number;
}

export interface IMultiPercentage {
  data?: IData[];
}

