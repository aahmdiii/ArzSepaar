
export interface ISwitch {
  label: string,
  callback: (event: boolean) => void,
  checked?: boolean,
  disabled?: boolean
}
