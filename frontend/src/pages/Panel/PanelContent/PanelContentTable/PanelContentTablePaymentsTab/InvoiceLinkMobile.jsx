import React from 'react';
import styles from './InvoiceLinkMobile.module.scss';
import { ReactComponent as EyeSVG } from '../../../../../media/svg/eye.svg';

export default function InvoiceLinkMobile({ setItem, items }) {
  const tableHeadMobile = [{ item: 'Reference' }, { item: 'Order ID' }, { item: 'Price' }];
  const Counter = { item: 1 };
  return (
    <div className={styles.mobileTableContainer}>
      <div className={styles.tabsWrapper}>
        {tableHeadMobile.map((item) => (
          <div
            className={styles.tableHead}
            key={item.item}
          >
            {item.item}
          </div>
        ))}
      </div>
      <div className={styles.contentWrapper}>
        {items?.map((i) => {
          Counter.item += 1;
          return (
            <div className={`${styles.tableRow} ${Counter.item % 2 === 0 ? styles.darkBg : ''}`} key={Math.random()}>
              <div className={`${styles.rowItem} ${styles.wl}`}>
                {' '}
                {i.reference}
              </div>
              <div style={{ padding: 0 }} className={`${styles.rowItem} ${styles.wmp}`}>
                {i.order_id ? i.order_id : '_'}
              </div>
              <div className={`${styles.rowItem} ${styles.wlp}`}>{`${Number(i.amount)} $`}</div>
              <div className={`${styles.rowItem} ${styles.wm} ${styles.section}`}>
                <button type="button" onClick={() => setItem(i)}>
                  <EyeSVG style={{ opacity: '.5' }} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
