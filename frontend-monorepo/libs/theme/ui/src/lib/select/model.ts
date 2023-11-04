export interface IOptionItem {
  value?: string,
  label?: string
}

export interface ISelectBox {
  options: Array<IOptionItem>,
  value: string | number,
  callback: (e: string) => void,
  isDisable?: boolean
}
