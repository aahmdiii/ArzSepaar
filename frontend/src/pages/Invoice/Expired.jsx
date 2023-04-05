import React from 'react';
import styles from './Expired.module.scss';

export default function Expired() {
  return (
    <div className={styles.container}>
      <span className={styles.limit}>
        Time limit for this address has expired. Please, create a new one
      </span>
      <span className={styles.shopsContact}>
        If you already sent the money please contact the shop
      </span>
      <div className={styles.separator} />
      <div className={styles.nextPayment}>
        <div>
          <span className={styles.walletAddress}>
            This wallet address is for
          </span>
          <span className={styles.transaction}> one transaction only.</span>
        </div>
        <span className={styles.walletAddress}>
          For the next payment, you will need to request a new invoice.
        </span>
      </div>
    </div>
  );
}
