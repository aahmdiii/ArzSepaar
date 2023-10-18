import { ReactNode } from 'react';

export interface IZionBaseCardProp {
  title?: string;
  labelButton?: string;
  description?: string;
  moreDescription?: string;
  children?: ReactNode;
  isImage: boolean;
  callBack?: () => void
}
