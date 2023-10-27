interface IData {
  sum: number,
  percentage: number,
  currency: string,
}

export interface IToolTip {
  data: IData[],
  index: number,
}
