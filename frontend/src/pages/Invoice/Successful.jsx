import React from 'react';
import styles from './Successful.module.scss';

export default function Successful() {
  return (
    <div className={styles.container}>
      <div className={styles.successIcon} />
      <span className={styles.message}>
        Success! Your transaction was successful and has been sent to seller
      </span>
      <span className={styles.description}>
        If you already sent the money please contact the shop
      </span>
      <div className={styles.altMessageWrapper}>
        <div>
          <span className={styles.defaultText}>
            Do not try to send money to the same address again!
          </span>
        </div>
      </div>
    </div>
  );
}
