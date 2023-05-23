import React from 'react';
import CurrencyFormatter from '../../../helpers/currency-formatter';
import styles from './TotalAmount.module.scss';

export default function TotalAmount({ data }) {
  let total = 0;
  function totalAmount(i) {
    (total += parseInt(i.sum, 10));
  }
  data?.map((i) => totalAmount(i));
  return (
    <div className={styles.container}>
      <div className={styles.title}>Total amount for chosen period</div>
      <div className={styles.totalAmountWrapper}>
        <div className={styles.amount}>{CurrencyFormatter(total, 'en-US')}</div>
        <p className={styles.currencySymbol}>$</p>
      </div>
    </div>
  );
}
