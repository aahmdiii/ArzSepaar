import { ReactNode } from 'react';

export interface IWidgetCardProp {
  children: ReactNode;
  title: string;
  tooltipText?: string;
}
