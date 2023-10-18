import { ReactNode } from 'react';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export interface ITable {
  children?: ReactNode,
  headerCells: IHeaderCell[],
}

export interface IHeader {
  headerCells: IHeaderCell[],
}
