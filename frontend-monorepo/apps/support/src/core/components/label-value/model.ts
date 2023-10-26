export interface ILabelValue {
  label: string,
  value: string | number | boolean,
  color?: () => void,
  fontSize?: string,
}
