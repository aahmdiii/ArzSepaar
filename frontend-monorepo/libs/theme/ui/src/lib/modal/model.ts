import { ReactNode } from 'react';

export interface IModal {
  setOpen: (value: boolean) => void,
  open: boolean,
  title?: string,
  explanation?: string,
  children?: ReactNode,
  maxWidth?: string,
  minWidth?: string,
}
