import {ReactNode} from 'react';

export type Anchor = 'top' | 'left' | 'bottom' | 'right';

export interface IZionDrawerProps {
  children: ReactNode;
  drawerPosition: Anchor;
  open: boolean,
  setOpen: (open: boolean) => void;
}
