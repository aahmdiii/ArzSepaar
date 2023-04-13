import React from 'react';
import { ReactComponent as MenuClose } from '../../../../../media/svg/close-menu.svg';
import styles from './BottomSheetInvoices.module.scss';

export default function BottomSheetInvoices({ item, setItem }) {
  return (
    <button type="button" className={styles.shadow} onClick={() => setItem()}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            Payment
            {item.reference}
          </div>
          <MenuClose className={styles.closeButton} />
        </div>
        <div className={styles.content}>
          <table className={styles.table}>
            <tbody>
              <tr>
                <td className={styles.itemName}>Original Price</td>
                <td className={styles.itemValue}>{`${item.amount} ${item.currency}`}</td>
              </tr>
              <tr>
                <td className={styles.itemName}>Amount sent</td>
                <td className={styles.itemValue}>{`${item.payment_amount || ''} ${item.payment_currency || '-'}`}</td>
              </tr>
              <tr>
                <td className={styles.itemName}>Amount received</td>
                <td className={styles.itemValue}>{`${item.payment_outcome_amount || ''} ${item.payment_currency || '-'}`}</td>
              </tr>
              <tr>
                <td className={styles.itemName}>Status</td>
                <td className={`${styles.itemValue} ${item.status}`}>{item.status}</td>
              </tr>
              <tr>
                <td className={styles.itemName}>Created at</td>
                <td className={styles.itemValue}>{`${item.created_at?.substring(0, 10)}, ${item.created_at?.substring(11, 16)}`}</td>
              </tr>
              <tr>
                <td className={styles.itemName}>Last updated at</td>
                <td className={styles.itemValue}>{`${item.modified_at?.substring(0, 10)}, ${item.modified_at?.substring(11, 16)}`}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </button>
  );
}
