import React from 'react';
import styles from './StepperVertical.module.scss';

export default function StepperVertical({ data }) {
  return (
    <div>
      <ul className={styles.list}>
        {/* eslint-disable-next-line */}
        <li className={data.invoice_status === 'Expired' ? styles.error : data.invoice_status === 'Pending' ? styles.pending : styles.success}>Waiting for payment</li>
        {/* eslint-disable-next-line */}
        <li className={data.invoice_status === 'Expired' ? styles.error : data.invoice_status === 'Rejected' ? styles.error : data.invoice_status !== 'Pending' && data.invoice_status !== 'Confirming' ? styles.success : data.invoice_status === 'Confirming' ? styles.pending : ''}>Confirming on blockchain</li>
        {/* eslint-disable-next-line */}
        <li className={data.invoice_status === 'Expired' ? styles.error : data.invoice_status !== 'Pending' && data.invoice_status !== 'Confirming' && data.invoice_status !== 'Rejected' && data.invoice_status !== 'Expired' ? styles.success : ''}>Confirmed on blockchain</li>
        {/* eslint-disable-next-line */}
        <li className={data.invoice_status === 'Expired' ? styles.error : data.invoice_status !== 'Pending' && data.invoice_status !== 'Confirming' && data.invoice_status !== 'Rejected' && data.invoice_status !== 'Expired' ? styles.success : ''}>Sending to seller</li>
        {/* eslint-disable-next-line */}
        <li className={data.invoice_status === 'Expired' ? styles.error : data.invoice_status !== 'Pending' && data.invoice_status !== 'Confirming' && data.invoice_status !== 'Rejected' && data.invoice_status !== 'Expired' ? styles.success : ''}>Received by seller</li>
      </ul>
    </div>
  );
}
