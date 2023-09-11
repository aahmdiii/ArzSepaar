import React from 'react';
import styles from './index.module.scss';
import { ReactComponent as Check } from '../../../media/svg/check-round-outline.svg';

export default function Successful() {
  return (
    <div className={styles.container}>
      <div className={styles.successIcon}>
        <Check />
      </div>
      <span className={styles.message}>
        Success! Your transaction was
        <br />
        successful and has been sent to seller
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
