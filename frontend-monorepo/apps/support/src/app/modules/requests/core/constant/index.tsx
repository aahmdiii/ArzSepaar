import { IListTabsItem } from '../model';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string;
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
  },
];

export const headerTableConversion: IHeaderCell[] = [
  { id: '1', label: 'Reference', textAlign: 'center' },
  { id: '1', label: 'Currency', textAlign: 'center' },
  { id: '2', label: 'Amount', textAlign: 'center' },
  { id: '3', label: 'Converted Amount', textAlign: 'center' },
  { id: '4', label: 'Created At', textAlign: 'center' },
  { id: '5', label: 'View', textAlign: 'center' },
];

export const headerTableMobileConversion: IHeaderCell[] = [
  { id: '1', label: 'Reference', textAlign: 'center' },
  { id: '2', label: 'Currency', textAlign: 'center' },
  { id: '3', label: 'Amount', textAlign: 'center' },
  { id: '5', label: 'View', textAlign: 'center' },
];

export const headerTableWithdrawal: IHeaderCell[] = [
  { id: '1', label: 'Reference', textAlign: 'center' },
  { id: '2', label: 'Amount', textAlign: 'center' },
  { id: '3', label: 'Address', textAlign: 'center' },
  { id: '4', label: 'Created at', textAlign: 'center' },
  { id: '5', label: 'Status', textAlign: 'center' },
  { id: '6', label: 'View', textAlign: 'center' },
];

export const headerTableMobileWithdrawal: IHeaderCell[] = [
  { id: '1', label: 'Reference', textAlign: 'center' },
  { id: '2', label: 'Amount', textAlign: 'center' },
  { id: '3', label: 'Address', textAlign: 'center' },
  { id: '4', label: 'View', textAlign: 'center' },
];

export const headerTablePayment: IHeaderCell[] = [
  { id: '1', label: 'Reference', textAlign: 'center' },
  { id: '2', label: 'Amount', textAlign: 'center' },
  { id: '4', label: 'Currency', textAlign: 'center' },
  { id: '3', label: 'Address', textAlign: 'center' },
  { id: '5', label: 'Created at', textAlign: 'center' },
  { id: '6', label: 'Status', textAlign: 'center' },
  { id: '7', label: 'View', textAlign: 'center' },
];

export const headerTableMobilePayment: IHeaderCell[] = [
  { id: '1', label: 'Reference', textAlign: 'center' },
  { id: '2', label: 'Amount', textAlign: 'center' },
  { id: '3', label: 'Status', textAlign: 'center' },
  { id: '4', label: 'View', textAlign: 'center' },
];

export const typeConversion = [
  { value: '', label: 'All Type' },
  { value: 'CONVERT', label: 'Convert' },
  { value: 'MANUAL_CONVERT', label: 'Manual Convert' },
];

export const status = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMING', label: 'Confirming' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'DELAYED', label: 'Delayed' },
  { value: 'UNDERPAID', label: 'Underpaid' },
  { value: 'OVERPAID', label: 'Overpaid' },
  { value: 'MULTIPLE', label: 'Multiple' },
];

export const statusConversion = [
  { value: '', label: 'All Status' },
  { value: 'APPROVING', label: 'Approving' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DISAPPROVED', label: 'Disapproved' },
];

export const statusWithdrawal = [
  { value: '', label: 'All Status' },
  { value: 'APPROVING', label: 'Approving' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMING', label: 'Confirming' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DISAPPROVED', label: 'Disapproved' },
];

export const typeWithdrawal = [
  { value: '', label: 'All Type' },
  { value: 'WITHDRAW', label: 'Withdraw' },
  { value: 'AFFILIATE_WITHDRAW', label: 'Affiliate Withdraw' },
  { value: 'BANK_WITHDRAWAL', label: 'Bank Withdrawal' },
  { value: 'MASS_WITHDRAWAL', label: 'Mass Withdrawal' },
];

export const typePayment = [
  { value: '', label: 'All Type' },
  { value: 'INVOICE_PAYMENT', label: 'Invoice Payment' },
  { value: 'POS_PAYMENT', label: 'Pos Payment' },
  { value: 'DONATION_PAYMENT', label: 'Donation Payment' },
  { value: 'SUBSCRIBE_PAYMENT', label: 'Subscribe Payment' },
  { value: 'PAYMENT', label: 'Payment' },
];

export const FixRate = [
  { value: '', label: 'Fix rate' },
  { value: 'true', label: 'True' },
  { value: 'false', label: 'False' },
];

export const FeePaidByUser = [
  { value: '', label: 'Fee paid by user' },
  { value: 'true', label: 'True' },
  { value: 'false', label: 'False' },
];
