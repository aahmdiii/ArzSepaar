import {ReactNode} from 'react';
import {IHeaderCell} from '@merchant/core/models/TableModel';
export const headerTable:IHeaderCell[] = [
  {
    id: '1',
    label: 'global.headerCurrency',
    textAlign: 'left',
  },
  {
    id: '3',
    label: 'global.percent',
    textAlign: 'left',
  },
  {
    id: '2',
    label: 'global.sum',
    textAlign: 'right',
  }
];
export interface IIDetailTable {
  currency_name: string;            
  coin_code: string;                
  network_token_standard?: string; 
  icon?: ReactNode;                 
  balance: string;                  
  percentage: number;               
  label: string;                   
}
