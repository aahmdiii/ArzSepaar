import { IHeaderCell } from '@merchant/core/models/TableModel';

export const tableSubscriptionsHeader = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'global.orderId',
    textAlign: 'center',
  },

  {
    id: '4',
    label: 'global.amount',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'subscription.users',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'subscription.freq',
    textAlign: 'center',
  },
  {
    id: '8',
    label: 'global.status',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '7',
    label: 'global.action',
    textAlign: 'center',
  },
];

export const tableSubscriptionsHeaderMobile = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },

  {
    id: '2',
    label: 'global.amount',
    textAlign: 'center',
  },
  {
    id: '7',
    label: 'global.status',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.action',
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

export const headerList: IHeaderCell[] = [];

export const posTerminal: IHeaderCell[] = [
  {
    id: 'reference',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: 'page_link',
    label: 'posPage.pageLink',
    textAlign: 'center',
  },
  {
    id: 'created_at',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: 'action',
    label: 'global.action',
    textAlign: 'center',
  },
];

export const posTerminalMobile: IHeaderCell[] = [
  {
    id: 'reference',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: 'page_link',
    label: 'posPage.pageLink',
    textAlign: 'center',
  },
  {
    id: 'action',
    label: 'global.action',
    textAlign: 'center',
  },
];
