import React from 'react';
import { Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CurrencyFormatter from '../../../helpers/currency-formatter';
import styles from './index.module.scss';

export default function TotalAmount({ data, loading }) {
  let total = 0;
  function totalAmount(i) {
    (total += parseInt(i.sum, 10));
  }
  data?.map((i) => totalAmount(i));
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.title}>{t('analytics.totalAmount')}</div>
      {
        loading
          ? <Skeleton variant="text" animation="wave" />
          : (
            <div className={styles.totalAmountWrapper}>
              <div className={styles.amount}>{CurrencyFormatter(total, 'en-US')}</div>
              <p className={styles.currencySymbol}>$</p>
            </div>
          )
      }
    </div>
  );
}
