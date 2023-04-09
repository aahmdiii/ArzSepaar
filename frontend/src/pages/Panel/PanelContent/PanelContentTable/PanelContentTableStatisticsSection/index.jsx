import React from 'react';
import BoxMultiPercentage from './BoxMultiPercentage';
import CurrencyFormatter from '../../../../../helpers/currency-formatter';
import styles from './index.module.scss';

const tableHead = [{ item: 'Currency' }, { item: 'Percent' }, { item: 'Sum' }];
const Counter = { item: 1 };

export default function PanelContentTableStatisticsSection({ data }) {
  let total = 0;
  data?.map((i) => (total += parseInt(i.network_total, 10)));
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
