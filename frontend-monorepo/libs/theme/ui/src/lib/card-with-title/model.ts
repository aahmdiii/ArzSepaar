import { ReactNode } from 'react';

export interface ICardWithTitleProp {
  title?: string;
  label?: string;
  explain: string;
  helper?: string;
  children?: ReactNode;
  isImage: boolean;
}
