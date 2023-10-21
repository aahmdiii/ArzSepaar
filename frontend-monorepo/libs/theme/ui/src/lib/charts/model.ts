type VariantChart = 'bar' | 'line';

export interface IData {
  xAxis?: string[],
  yAxis?: number[],
  variant: VariantChart,
  option: object,
}

export interface IParams {
  name?: string,
  value?: string,
}
