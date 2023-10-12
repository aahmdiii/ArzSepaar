export interface ICheckBox {
  variant: 'filled' | 'outlined';
  label?: string;
  checked?: boolean;
  callback: (e: boolean) => void;
}
