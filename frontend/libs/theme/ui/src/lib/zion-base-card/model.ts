import { ReactNode } from 'react';

type TypographyVariant = 'xLarge' | 'largeBold';

export interface IZionBaseCardProp {
  title?: string;
  labelButton?: string;
  description?: string;
  moreDescription?: string;
  children?: ReactNode;
  callBack?: () => void;
  titleSize?: TypographyVariant;
  isLine?: boolean;
  isLoading?: boolean;
  opacity?: string;
  disable?: boolean;
  withoutBorderBottom?: boolean
}
