export interface IData {
  currency: string,
  sum: number,
  percentage: number,
}

export interface IPercent {
  currency: string;
  percentage: number;
}

export interface IMultiPercentage {
  data: IData[];
}

