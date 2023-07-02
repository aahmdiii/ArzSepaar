import React from 'react';
import moment from 'moment';
import styles from './index.module.scss';

export default function Search({ children, setSince, setUntil }) {
  const date = moment.now();
  const today = () => {
    setSince(moment(date).format('YYYY-MM-DD'));
    setUntil(moment(date).format('YYYY-MM-DD'));
  };
  const month = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(1, 'month').format('YYYY-MM-DD'));
  };
  const week = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(1, 'week').format('YYYY-MM-DD'));
  };
  const years = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(10, 'years').format('YYYY-MM-DD'));
  };
  return (
    <div className={styles.filter}>
      <div className={styles.filterSection}>
        <button className={styles.button} type="button" onClick={today}>Today</button>
        <button className={styles.button} type="button" onClick={week}>This week</button>
        <button className={styles.button} type="button" onClick={month}>This month</button>
        <div className={styles.buttonSection}>
          <button className={styles.button} type="button" onClick={years}>All time</button>
          <div className={styles.mobileChildren}>
            {children}
          </div>
        </div>
      </div>
      <div className={styles.children}>
        {children}
      </div>
    </div>
  );
}
