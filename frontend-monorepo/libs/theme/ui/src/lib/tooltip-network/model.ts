interface IData {
  amount: number,
  percentage: number,
  name: string,
}

export interface IToolTip {
  data: IData[],
  index: number,
}
