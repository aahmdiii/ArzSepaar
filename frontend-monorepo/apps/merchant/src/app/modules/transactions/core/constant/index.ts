import {IListTabsItem} from '@merchant/src/core/models';
import {IHeaderCell} from '@merchant/src/core/models/TableModel';
import {IConversionsTable, IPaymentTable, IWithdrawals} from '@merchant/src/app/modules/transactions/core/model';

export const listTabsItemTransactions:IListTabsItem[] = [
  {
    label: 'Payments',
    value: 'payments',
    isDisable: false,
  },
  {
    label: 'Conversions',
    value: 'conversions',
    isDisable: false,
  },
  {
    label: 'Withdrawals',
    value: 'withdrawals',
    isDisable: false,
  }
];


export const paymentsTransactionsStatus = [
  {
    label: 'All status',
    value: '1'
  },
  {
    label: 'Pending',
    value: '2'
  }
]
export const paymentsTransactionsFixedRate = [
  {
    label: 'Fixed Rate',
    value: '1'
  },
  {
    label: 'True',
    value: '2'
  }

]
export const paymentsTransactionsCurrency = [
  {
    label: 'BTC',
    value: '1'
  },
  {
    label: 'TRX',
    value: '2'
  }

]


export const paymentsListHeaderTable:IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Payment Amount',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Receive Amount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'outcome Amount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Status',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Action',
    textAlign: 'center',
  },
];
export const conversionsListHeaderTable:IHeaderCell[] = [
  {
    id: '1',
    label: 'Reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Amount from',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Amount to',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Last updated at',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Status',
    textAlign: 'center',
  },
];


export const transactionsPaymentsListItems:IPaymentTable[] = [
  {
    reference: 'string',
    paymentAmount: 'string',
    receiveAmount: 'string',
    outcomeAmount: 'string',
    status: 'string',
    createdAt: 'string',
  },
];


export const transactionsConversionsListItem:IConversionsTable[] = [
  {
    reference: 'reference',
    amountFrom: 'amount from',
    amountTo: 'amount to',
    createdAt: 'Created at',
    lastUpdate: 'Last updated at',
    status: 'status'
  }
]

export const withdrawalsListHeaderTable:IHeaderCell[] = [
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
    id: '3',
    label: 'Address',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Last updated at',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Status',
    textAlign: 'center',
  },
]


export const transactionsWithdrawalsListItem:IWithdrawals[] = [
  {
    reference: 'reference',
    amount: 'amount',
    address: 'address',
    createdAt: 'Created at',
    lastUpdate: 'Last updated at',
    status: 'status'
  }
]
