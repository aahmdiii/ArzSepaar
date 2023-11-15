interface IData {
  amount: number,
  percentage: number,
  currency_name: string,
}

export interface IToolTip {
  data: IData[],
  index: number,
}
