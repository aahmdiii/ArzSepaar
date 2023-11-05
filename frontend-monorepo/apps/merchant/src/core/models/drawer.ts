export type Anchor = 'top' | 'left' | 'bottom' | 'right';

export interface IDrawerProps {
  drawerPosition: Anchor;
  open: boolean,
  setOpen: (open: boolean) => void;
}
