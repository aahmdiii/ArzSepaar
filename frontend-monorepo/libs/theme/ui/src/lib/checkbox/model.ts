export interface ICheckBox {
  value?: boolean;
  variant: 'filled' | 'outlined';
  label?: string;
  isChecked?: boolean;
  callback: (e: boolean) => void;
  labelPlacement?: 'start' | 'end' | 'top' | 'bottom' | undefined,
}
