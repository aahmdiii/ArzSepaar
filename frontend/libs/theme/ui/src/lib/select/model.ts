export interface IOptionItem {
  value?: string | number,
  label?: string
}

export interface ISelectBox {
  options: Array<IOptionItem>,
  value?: string | number | object| boolean,
  callback: (e: string | number) => void,
  isDisable?: boolean,
  multiSelect?: boolean
}
