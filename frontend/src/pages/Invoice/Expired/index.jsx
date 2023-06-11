import React from 'react';
import styles from './index.module.scss';
import { ReactComponent as ExclamationCircle } from '../../../media/svg/exclamation-circle.svg';

export default function Expired({ data }) {
  return (
    <div className={styles.container}>
      <ExclamationCircle className={styles.expiredIcon} />
      {data.invoice_status === 'Expired'
        ? (
          <span className={styles.limit}>
            Time limit for this address has expired. Please, create a new one
          </span>
        ) : (
          <span className={styles.limit}>
            {data.invoice_status}
            <span> Please, create a new one</span>
          </span>
        )}
      <span className={styles.shopsContact}>
        If you already sent the money please contact the shop
      </span>
      <div className={styles.nextPayment}>
        <div>
          <span className={styles.walletAddress}>
            Do not try to send money to the same address again!
          </span>
        </div>
      </div>
    </div>
  );
}
