import React, { useState } from 'react';
import { Button } from '@mui/material';
import moment from 'moment';
import styles from './index.module.scss';

export default function Search({ children, setSince, setUntil }) {
  const [timeUnit, setTimeUnit] = useState('month');
  const date = moment.now();
  const month = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(1, 'month').format('YYYY-MM-DD'));
    setTimeUnit('month');
  };
  const week = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(1, 'week').format('YYYY-MM-DD'));
    setTimeUnit('week');
  };
  const years = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(10, 'years').format('YYYY-MM-DD'));
    setTimeUnit('years');
  };
  return (
    <div className={styles.filter}>
      <div className={styles.filterSection}>
        <Button variant="outlined" color={timeUnit === 'week' ? 'success' : 'grey'} onClick={week}>This week</Button>
        <Button variant="outlined" color={timeUnit === 'month' ? 'success' : 'grey'} onClick={month}>This month</Button>
        <div className={styles.buttonSection}>
          <Button
            variant="outlined"
            color={timeUnit === 'years' ? 'success' : 'grey'}
            onClick={years}
          >
            All time
          </Button>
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
