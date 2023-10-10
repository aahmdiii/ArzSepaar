import { ReactNode } from 'react';

export interface IHeadCell {
  id: string;
  label: string;
  textAlign: 'center' | 'left' | 'right' | 'justify' | 'inherit' | undefined,
}

export interface ITable {
  children?: ReactNode,
  headerListLabel: IHeadCell[],
}

export interface IHeader {
  headLabel: IHeadCell[],
}

