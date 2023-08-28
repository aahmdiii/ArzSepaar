import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button } from '@mui/material';
import moment from 'moment';
import styles from './index.module.scss';
import DateRangePicker from '../../../components/DateRangePicker';
import DateField from '../../../components/DateField';
import { GeneralSettings } from '../../../configs/consts';

export default function Search({
  children, setSince, setTypeUnit, setUntil,
}) {
  const [calc, setCalc] = useState([{
    startDate: new Date(GeneralSettings.Analytics.ChartStartDate),
    endDate: new Date(GeneralSettings.Analytics.ChartEndDate),
    key: 'selection',
    color: 'var(--accent-color)',
  }]);
  const [showCalc, setShowCalc] = useState(false);
  const [timeUnit, setTimeUnit] = useState('year');
  const date = moment.now();
  const month = () => {
    const currentDate = moment();
    const firstDayOfMonth = moment().startOf('month');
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

  const calcOnAcceptHandler = () => {
    setShowCalc(false);
    setUntil(moment(calc[0].endDate).format('YYYY-MM-DD'));
    setSince(moment(calc[0].startDate).format('YYYY-MM-DD'));
    setTypeUnit('day');
    setTimeUnit('moz');
  };

  const { t } = useTranslation();

  return (
    <div className={styles.filter}>
      <div className={styles.filterSection}>
        <Box marginTop="16px">
          <DateField
            state={calc}
            setShow={setShowCalc}
            isAllTime={timeUnit === 'years'}
          />
        </Box>
        <Button variant="outlined" color={timeUnit === 'week' ? 'success' : 'grey'} onClick={week}>{t('analytics.thisWeek')}</Button>
        <Button variant="outlined" color={timeUnit === 'month' ? 'success' : 'grey'} onClick={month}>{t('analytics.thisMonth')}</Button>
        <Button variant="outlined" color={timeUnit === 'year' ? 'success' : 'grey'} onClick={years}>{t('analytics.thisYear')}</Button>
        <div className={styles.buttonSection}>
          <Button
            variant="outlined"
            color={timeUnit === 'years' ? 'success' : 'grey'}
            onClick={allTimes}
          >
            {t('analytics.allTime')}
          </Button>
        </div>
        <div className={styles.mobileChildren}>
          {children}
        </div>
      </div>
      <div className={styles.children}>
        {children}
      </div>
      <DateRangePicker
        state={calc}
        setState={setCalc}
        open={showCalc}
        handleCloseModal={() => setShowCalc(false)}
        setModalOpen={setShowCalc}
        onAccept={calcOnAcceptHandler}
        hasDatePicker
        hasDateRange={false}
      />
    </div>
  );
}
