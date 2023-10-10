export interface ICheckBox {
  label?: string,
  checked?: boolean,
  callback: (e: boolean) => void
}
