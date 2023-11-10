
export interface ISwitch {
  label: string,
  callback: (event: boolean) => void,
  isChecked: boolean,
  isDisabled: boolean,
  value?: string | boolean
}
