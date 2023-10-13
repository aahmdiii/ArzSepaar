import { ReactNode } from 'react';

export interface ICardWithTitleProp {
  title?: string;
  labelButton?: string;
  description: string;
  moreDescription?: string;
  children?: ReactNode;
  isImage: boolean;
}
