import React from 'react';
import styles from './index.module.scss';

export default function StepperVertical({ data }) {
  function CheckForPending(status) {
    if (status === 'Pending') {
      return styles.pending;
    } if (status === 'Expired' || status === 'Rejected') {
      return styles.error;
    }
    return styles.success;
  }
  function ChekForConfirming(status) {
    if (status === 'Confirming') {
      return styles.pending;
    } if (status === 'Expired' || status === 'Rejected') {
      return styles.error;
    } if (status === 'Pending') {
      return 0;
    }
    return styles.success;
  }
  function CheckForConfirmed(status) {
    if (status === 'Confirmed' || status === 'Completed' || status === 'Overpaid' || status === 'Underpaid' || status === 'Delayed') {
      return styles.success;
    } if (status === 'Expired' || status === 'Rejected') {
      return styles.error;
    }
    return false;
  }
  return (
    <div>
      <ul className={styles.list}>
        <li className={CheckForPending(data.invoice_status)}>Waiting for payment</li>
        <li className={ChekForConfirming(data.invoice_status)}>Confirming on blockchain</li>
        <li className={CheckForConfirmed(data.invoice_status)}>Confirmed on blockchain</li>
        <li className={CheckForConfirmed(data.invoice_status)}>Sending to seller</li>
        <li className={CheckForConfirmed(data.invoice_status)}>Received by seller</li>
      </ul>
    </div>
  );
}
