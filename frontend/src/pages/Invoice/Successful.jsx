import React from 'react';
import styles from './Successful.module.scss';

export default function Successful() {
  return (
    <div className={styles.container}>
      <span className={styles.message}>
        Success! Your transaction was successful and has been sent to seller
      </span>
      <span className={styles.description}>
        You can close this window
      </span>
      <div className={styles.separator} />
      <div className={styles.altMessageWrapper}>
        <div>
          <span className={styles.defaultText}>
            This wallet address is for
          </span>
          <span className={styles.boldText}> one transaction only.</span>
        </div>
        <span className={styles.defaultText}>
          For the next payment, you will need to request a new invoice.
        </span>
      </div>
    </div>
  );
}
