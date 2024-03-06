import { ReactNode } from 'react';

export interface IModal {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  title?: string;
  description?: string;
  children?: ReactNode;
  maxWidth?: string;
  minWidth?: string;
  onClose?: () => void;
  style?: object
}
