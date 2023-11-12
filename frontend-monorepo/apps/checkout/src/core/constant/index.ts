import {
  IInvoiceDto,
  InvoiceTabType,
} from '@checkout/app/modules/invoice/core/model';

export enum TYPE_CURRENCIES {
  POPULAR = 'currency_popular',
  STABLE = 'currency_stable',
  ALL = '',
}

export const listTabsInvoice: InvoiceTabType[] = [
  {
    label: 'Popular',
    value: TYPE_CURRENCIES.POPULAR,
    isDisable: false,
  },
  {
    label: 'Stable Coins',
    value: TYPE_CURRENCIES.STABLE,
    isDisable: false,
  },
  {
    label: 'All',
    value: TYPE_CURRENCIES.ALL,
    isDisable: false,
  },
];

export const initialInvoice: IInvoiceDto = {
  id: '',
  created_at: '',
  modified_at: '',
  reference: '',
  order_id: null,
  order_description: null,
  amount: 0,
  currency: '',
  shop_name: '',
  shop_active: true,
  shop_currencies: [
    {
      currency_id: '',
      coin_name: '',
      currency_name: '',
      name: '',
      currency_popular: 'True',
      currency_stable: 'True',
    },
  ],
};
