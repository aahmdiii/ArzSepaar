import {IListTabsItem} from '@merchant/core/models';
import {IHeaderCell} from '@merchant/core/models/TableModel';
import {IConversionsTable, IPaymentTable, IWithdrawals} from '@merchant/app/modules/transactions/core/model';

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
    id: '5',
    label: 'Status',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Created at',
    textAlign: 'center',
  },
  {
    id: '7',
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
    id: '5',
    label: 'Last updated at',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Status',
    textAlign: 'center',
  },
];


export const transactionsPaymentsListItems:IPaymentTable[] = [
  {
    reference__icontains: 'string1',
    paymentAmount: 'string2',
    receiveAmount: 'string3',
    outcomeAmount: 'string4',
    status: 'string5',
    createdAt: 'string6',
  },
];


export const transactionsConversionsListItem:IConversionsTable[] = [
  {
    reference__icontains: 'reference',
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
    id: '5',
    label: 'Last updated at',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'Status',
    textAlign: 'center',
  },
]


export const transactionsWithdrawalsListItem:IWithdrawals[] = [
  {
    reference__icontains: 'reference1',
    amount: 'amount2',
    address: 'address3',
    createdAt: 'Created at4',
    lastUpdate: 'Last updated at5',
    status: 'status6'
  }
]
