import { ReactNode } from 'react';

export type WithChildren = {
  children?: ReactNode;
};

export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}
