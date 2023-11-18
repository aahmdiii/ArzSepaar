import {IHeaderCell} from '@merchant/core/models/TableModel';

export const tableSubscriptionsHeader = [
  {
    id: '1',
    label: 'Invoice ID',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Order ID',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Description',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Price',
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
    id: '7',
    label: 'Status',
    textAlign: 'center',
  },
  {
    id: '8',
    label: 'Action',
    textAlign: 'center',
  }
]


export const tableSubscriptionsItem = [
  {
    invoiceId: 'string',
    orderId: 'string',
    users: 'str',
    description: 'string',
    price: 'string',
    freq: 'string',
    status: 'string',
  }
]


export const PeriodMonth = [
  {
    value: 30,
    label: '1 Month'
  },
  {
    value: 60,
    label: '2 Month'
  },
  {
    value: 90,
    label: '3 Month'
  }

]

export const itemListLabel = [
  {
    label: 'analytics.subscription.invoiceId',
    value: 'invoice'
  },
  {
    label: 'analytics.subscription.orderId',
    value: 'order'
  },
  {
    label: 'analytics.subscription.descriptionTitle',
    value: 'description'
  },
  {
    label: 'analytics.subscription.payCurrency',
    value: 'pay'
  },
  {
    label: 'analytics.subscription.priceUsd',
    value: 'price'
  },
  {
    label: 'analytics.subscription.frequency',
    value: 'frequency'
  },
  {
    label: 'analytics.subscription.users',
    value: 'users'
  },
  {
    label: 'global.status',
    value: 'status'
  },
  {
    label: 'analytics.subscription.startAt',
    value: 'started'
  },
]


export const headerList: IHeaderCell[] = []
export const itemListTable = [
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
  {
    email: 'email@dmeo.com',
    status: 'Accepted',
    statusSub: 'Unsubscription'
  },
]


export const posTerminal: IHeaderCell[] = [
  {
    id: 'page_link',
    label: 'Page Link',
    textAlign: 'left',
  },
  {
    id: 'action',
    label: 'Action',
    textAlign: 'right',
  }
]
