import { ReactNode } from 'react';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: 'center' | 'left' | 'right' | 'justify' | 'inherit' | undefined,
}

export interface ITable {
  children?: ReactNode,
  headerCells: IHeaderCell[],
}

export interface IHeader {
  headerCells: IHeaderCell[],
}
