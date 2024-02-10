export interface IOptionItem {
  value?: string | number,
  label?: string
}

export interface ISelectBox {
  options: Array<IOptionItem>,
  value?: string | number | object,
  callback: (e: string | number) => void,
  isDisable?: boolean
}
