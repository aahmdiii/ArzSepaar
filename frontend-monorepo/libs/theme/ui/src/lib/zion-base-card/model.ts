import { ReactNode } from 'react';

type TypographyVariant = | 'xLarge' | 'largeBold';
export interface IZionBaseCardProp {
  title?: string;
  labelButton?: string;
  description?: string;
  moreDescription?: string;
  children?: ReactNode;
  isImage: boolean;
  callBack?: () => void,
  titleSize?: TypographyVariant,
}
