import React from 'react';
import { Capitalize } from '../../../../../helpers/funcs';
import styles from './TransactionInfo.module.scss';

const transactionDetails = [
  { id: 0, title: 'Order id', value: 'id' },
  { id: 1, title: 'Order description', value: 'description' },
  { id: 2, title: 'Original price', value: 'amount' },
  { id: 3, title: 'Pay price', value: 'payment_amount' },
  { id: 4, title: 'Actually paid', value: 'payment_received_amount' },
  { id: 5, title: 'Currency rate', value: 'payment_rate' },
  { id: 7, title: 'Amount received', value: 'payment_outcome_amount' },
  { id: 8, title: 'Funds transfer date', value: 'deposited_at' },
  { id: 9, title: 'Type', value: 'crypto2crypto' },
  { id: 10, title: 'Status', value: 'status' },
  { id: 11, title: 'Created at', value: 'created_at' },
  { id: 12, title: 'Updated at', value: 'modified_at' },
  { id: 13, title: 'Payin address', value: 'payment_address' },
  { id: 15, title: 'Payin hash', value: 'deposit_hash' },
  { id: 17, title: 'Fixed rate', value: 'payment_fixed_rate' },
  { id: 18, title: 'Fee paid by user', value: 'payment_fee_paid_by_user' },
  { id: 19, title: 'Deposit at', value: 'deposited_at' },
];
export default function TransactionInfo({ invoices }) {
  function details(item) {
    if (invoices[item.value]) {
      if (item.value === 'payment_fixed_rate' || item.value === 'payment_fee_paid_by_user') {
        return Capitalize(invoices[item.value]?.toString()) || '';
      }
      if (item.value === 'created_at' || item.value === 'modified_at' || item.value === 'deposited_at') {
        if (invoices[item.value]) {
          return `${invoices[item.value]?.substring(0, 10)}, ${invoices[item.value]?.substring(11, 16)}`;
        }
        return '';
      }
      return invoices[item.value]?.toString() || '';
    }
    if (item?.value === 'amount') {
      return invoices.currency;
    }
    if (item.title === 'Type') {
      return 'crypto2crypto';
    }
    if (item.value === 'payment_outcome_amount' || item.value === 'payment_received_amount' || item.value === 'payment_amount') {
      if (invoices[item.value]) {
        return invoices.payment_currency || '';
      }
      return '';
    }
    return '-';
  }

  return (
    <div className={styles.container}>
      <div className={styles.title}>
        Payment
        {invoices.reference}
      </div>
      <table>
        {transactionDetails.map((item) => (
          <tr className={styles.items}>
            <td className={`${styles.itemTitle} ${styles.font12Sb}`}>{item.title}</td>
            <td className={`${styles.itemValue} ${styles.font12m} ${invoices[item.value]}`}>
              {details(item)}
            </td>
          </tr>
        ))}
      </table>
    </div>
  );
}
