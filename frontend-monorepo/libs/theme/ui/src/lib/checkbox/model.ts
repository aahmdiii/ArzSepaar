export interface ICheckBox {
  variant: 'filled' | 'outlined';
  label?: string;
  isChecked?: boolean;
  callback: (e: boolean) => void;
  labelPlacement?: 'start' | 'end' | 'top' | 'bottom' | undefined
}
