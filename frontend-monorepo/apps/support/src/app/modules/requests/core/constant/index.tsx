import {IListTabsItem} from '../model';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const listTabsItem: IListTabsItem[] = [
  {
    label: 'Conversions',
    value: 'conversions',
    isDisable: false,
  },
  {
    label: 'Withdrawals',
    value: 'withdrawals',
    isDisable: false,
  },
  {
    label: 'Payments',
    value: 'payments',
    isDisable: false,
  }
];

export const headerTableConversion: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '1', label: 'Currency', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Converted Amount', textAlign: 'center'},
  {id: '4', label: 'Created at', textAlign: 'center'},
  {id: '5', label: 'View', textAlign: 'center'},
];

export const headerTableMobileConversion: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Currency', textAlign: 'center'},
  {id: '3', label: 'Amount', textAlign: 'center'},
  {id: '5', label: 'View', textAlign: 'center'},
];

export const headerTableWithdrawal: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
  {id: '4', label: 'Created at', textAlign: 'center'},
  {id: '5', label: 'Status', textAlign: 'center'},
  {id: '6', label: 'View', textAlign: 'center'},
];

export const headerTableMobileWithdrawal: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
  {id: '4', label: 'View', textAlign: 'center'},
];

export const headerTablePayment: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '4', label: 'Currency', textAlign: 'center'},
  {id: '3', label: 'Address', textAlign: 'center'},
  {id: '5', label: 'Created at', textAlign: 'center'},
  {id: '6', label: 'Status', textAlign: 'center'},
  {id: '7', label: 'View', textAlign: 'center'},
];

export const headerTableMobilePayment: IHeaderCell[] = [
  {id: '1', label: 'Reference', textAlign: 'center'},
  {id: '2', label: 'Amount', textAlign: 'center'},
  {id: '3', label: 'Status', textAlign: 'center'},
  {id: '4', label: 'View', textAlign: 'center'},
];

export const level = [
  {value: '0', label: 'Level'},
  {value: '1', label: 'Level 1'},
];

export const typeConversion = [
  {value: '', label: 'All Type'},
  {value: '1', label: 'Convert'},
  {value: '2', label: 'Manual Convert'},
];

export const status = [
  {value: '', label: 'All Status'},
  {value: '1', label: 'Accepting'},
  {value: '2', label: 'Pending'},
  {value: '3', label: 'Confirming'},
  {value: '4', label: 'Expired'},
  {value: '5', label: 'Completed'},
  {value: '6', label: 'Rejected'},
  {value: '7', label: 'Refunding'},
  {value: '8', label: 'Refunded'},
  {value: '9', label: 'Canceled'},
  {value: '10', label: 'Delayed'},
  {value: '11', label: 'Underpaid'},
  {value: '12', label: 'Overpaid'},
  {value: '13', label: 'Multiple'},
  {value: '14', label: 'Resolved'},
];

export const typeWithdrawal = [
  {value: '', label: 'All Type'},
  {value: '1', label: 'Withdraw'},
  {value: '2', label: 'Affiliate Withdraw'},
  {value: '3', label: 'Bank Withdrawal'},
  {value: '4', label: 'Mass Withdrawal'},
];

export const typePayment = [
  {value: '', label: 'All Type'},
  {value: '1', label: 'Invoice Payment'},
  {value: '2', label: 'Pos Payment'},
  {value: '3', label: 'Donation Payment'},
  {value: '4', label: 'Subscribe Payment'},
  {value: '5', label: 'Payment'},
];

export const FixRate = [
  {value: '', label: 'Fix rate'},
  {value: 'true', label: 'True'},
  {value: 'false', label: 'False'},
];

export const FeePaidByUser = [
  {value: '', label: 'Fee paid by user'},
  {value: 'true', label: 'True'},
  {value: 'false', label: 'False'},
];

export const moreListConversion = [
  {
    label: 'Details',
    link: '/requests/conversions/details/',
  },
];

export const moreListWithdrawal = [
  {
    label: 'Details',
    link: '/requests/withdrawals/details/',
  },

];
export const moreListPayment = [
  {
    label: 'Details',
    link: '/requests/payments/details/',
  },
];
