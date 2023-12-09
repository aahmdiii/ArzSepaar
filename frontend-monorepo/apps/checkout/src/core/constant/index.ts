import { IInvoice, InvoiceTabType } from '@checkout/core/models';

export enum TYPE_CURRENCIES {
  POPULAR = 'popular',
  STABLE = 'stable',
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

export const initialInvoice: IInvoice = {
  id: '',
  amount: 0,
  currency: '',
  shop_name: '',
  shop_active: true,
  shop_currencies: [
    {
      currency_id: '',
      coin_name: '',
      name: '',
      currency_popular: 'True',
      currency_stable: 'True',
    },
  ],
};

export const footerText = [
  {
    title: 'footer.referral',
    link: `${import.meta.env.VITE_MERCHANT}affiliate`,
  },
  {
    title: 'footer.privacy',
    link: `${import.meta.env.VITE_LANDING}aml/`,
  },
  {
    title: 'footer.terms',
    link: `${import.meta.env.VITE_LANDING}pdp/`,
  },
  {
    title: 'footer.help',
    link: `${import.meta.env.VITE_MERCHANT}help`,
  },
];
