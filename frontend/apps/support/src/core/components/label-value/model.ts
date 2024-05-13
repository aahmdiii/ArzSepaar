export interface ILabelValue {
  label: string,
  value: string | number | boolean | undefined,
  color?: () => void,
  fontSize?: string,
  isEdit?: boolean,
  setOpen?: (value: boolean) => void,
}
