import React from 'react';
import BoxMultiPercentage from './BoxMultiPercentage';
import CurrencyFormatter from '../../../../../helpers/currency-formatter';
import styles from './index.module.scss';

export default function PanelContentTableStatisticsSection({ data }) {
  let total = 0;
  function totalAmount(i) {
    (total += parseInt(i.network_total, 10));
  }
  data?.map((i) => totalAmount(i));
  return (
    <div className={styles.container}>
      <div className={styles.title}>Total amount for chosen period</div>
      <div className={styles.totalAmountWrapper}>
        <div className={styles.amount}>{CurrencyFormatter(total, 'en-US')}</div>
        <p className={styles.currencySymbol}>$</p>
      </div>
      <BoxMultiPercentage data={data} />
    </div>
  );
}
