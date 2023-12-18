import { IHeaderCell } from '@merchant/core/models/TableModel';

export const tableSubscriptionsHeader = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Order ID',
    textAlign: 'center',
  },

  {
    id: '4',
    label: 'Amount',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'Users',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Freq',
    textAlign: 'center',
  },
  {
    id: '8',
    label: 'Status',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Created At',
    textAlign: 'center',
  },
  {
    id: '7',
    label: 'Actions',
    textAlign: 'center',
  },
];

export const tableSubscriptionsHeaderMobile = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },

  {
    id: '2',
    label: 'Amount',
    textAlign: 'center',
  },
  {
    id: '7',
    label: 'Status',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Actions',
    textAlign: 'center',
  },
];

export const PeriodMonth = [
  {
    value: 30,
    label: '1 Month',
  },
  {
    value: 60,
    label: '2 Month',
  },
  {
    value: 90,
    label: '3 Month',
  },
];

export const itemListLabel = [
  {
    label: 'global.reference',
    value: 'invoice',
  },
  {
    label: 'analytics.subscription.orderId',
    value: 'order',
  },
  {
    label: 'analytics.subscription.descriptionTitle',
    value: 'description',
  },
  {
    label: 'analytics.subscription.payCurrency',
    value: 'pay',
  },
  {
    label: 'analytics.subscription.priceUsd',
    value: 'price',
  },
  {
    label: 'analytics.subscription.frequency',
    value: 'frequency',
  },
  {
    label: 'analytics.subscription.users',
    value: 'users',
  },
  {
    label: 'global.status',
    value: 'status',
  },
  {
    label: 'analytics.subscription.startAt',
    value: 'started',
  },
];

export const headerList: IHeaderCell[] = [];

export const posTerminal: IHeaderCell[] = [
  {
    id: 'reference',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: 'page_link',
    label: 'Page Link',
    textAlign: 'center',
  },
  {
    id: 'created_at',
    label: 'Created At',
    textAlign: 'center',
  },
  {
    id: 'action',
    label: 'Actions',
    textAlign: 'center',
  },
];

export const posTerminalMobile: IHeaderCell[] = [
  {
    id: 'reference',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: 'page_link',
    label: 'Page Link',
    textAlign: 'center',
  },
  {
    id: 'action',
    label: 'Actions',
    textAlign: 'center',
  },
];
