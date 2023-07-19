import React, { useState } from 'react';
import { Button } from '@mui/material';
import moment from 'moment';
import styles from './index.module.scss';

export default function Search({
  children, setSince, setTypeUnit, setUntil,
}) {
  const [timeUnit, setTimeUnit] = useState('month');
  const date = moment.now();
  const month = () => {
    const currentDate = moment();
    const firstDayOfMonth = moment(currentDate).startOf('month');
    const lastDayOfMonth = moment(currentDate).endOf('month');

    const firstDayFormatted = firstDayOfMonth.format('YYYY-MM-DD');
    const lastDayFormatted = lastDayOfMonth.format('YYYY-MM-DD');
    setUntil(lastDayFormatted);
    setSince(firstDayFormatted);
    setTypeUnit('day');
    setTimeUnit('month');
  };
  const week = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(1, 'week').format('YYYY-MM-DD'));
    setTypeUnit('day');
    setTimeUnit('week');
  };
  const years = () => {
    setUntil('');
    setSince('');
    setTypeUnit('month');
    setTimeUnit('year');
  };
  const allTimes = () => {
    setUntil(moment(date).format('YYYY-MM-DD'));
    setSince(moment().subtract(10, 'years').format('YYYY-MM-DD'));
    setTypeUnit('month');
    setTimeUnit('years');
  };
  return (
    <div className={styles.filter}>
      <div className={styles.filterSection}>
        <Button variant="outlined" color={timeUnit === 'week' ? 'success' : 'grey'} onClick={week}>This week</Button>
        <Button variant="outlined" color={timeUnit === 'month' ? 'success' : 'grey'} onClick={month}>This month</Button>
        <Button variant="outlined" color={timeUnit === 'year' ? 'success' : 'grey'} onClick={years}>This year</Button>
        <div className={styles.buttonSection}>
          <Button
            variant="outlined"
            color={timeUnit === 'years' ? 'success' : 'grey'}
            onClick={allTimes}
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
