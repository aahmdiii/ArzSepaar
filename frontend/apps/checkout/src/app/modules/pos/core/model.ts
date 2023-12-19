import { ReactNode } from 'react';
import { IShopCurrency } from '@checkout/core/models';

export type ActionType = 'clear' | 'backspace' | 'submit' | '00' | '.';

export type KeyboardButtonType = {
  value: number | ActionType;
  callback: (value: number | ActionType) => void;
  children?: ReactNode;
  color?: string;
};

export interface IKeyboard {
  onButtonClickKeyboard: (numberVal: number | string) => void;
}

export interface IPos {
  id: string;
  shop_name: string;
  shop_active: boolean;
  shop_currencies: IShopCurrency[];
  shop:string,
  slug: string;
}

export interface IPosDtoOut {
  currency: string,
  amount: number,
}
