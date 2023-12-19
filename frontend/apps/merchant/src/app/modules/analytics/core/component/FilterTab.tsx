import React, { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import FilterDateCard from '../component/FilterDateCard';
import ChartTypeTab from '../component/ChartTypeTab';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import moment from 'moment/moment';
import { ZionColor } from '@mui/material/styles/createPalette';
import Grid from '@mui/material/Grid';
import { DateInput, DatePicker } from '@new-zion/theme-ui';

export type StateType = {
  color?: string;
  startDate: Date;
  key: string;
  endDate: Date;
};

export interface IFilterTab {
  totalAmount?: string | number;
  setCreatedAtGt: (e: string) => void;
  setCreatedAtLt: (e: string) => void;
  setTypeUnit: (e: string) => void;
  isDatePickerOpen: boolean;
  setIsDatePickerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  stateDatePicker: StateType[];
  setStateDatePicker: React.Dispatch<React.SetStateAction<StateType[]>>;
  acceptDatePicker: () => void;
  isShowAllTime: boolean;
  setIsShowAllTime: (event: boolean) => void;
}

const FilterTab: FC<IFilterTab> = ({
  totalAmount,
  setTypeUnit,
  setCreatedAtLt,
  setCreatedAtGt,
  setIsDatePickerOpen,
  isDatePickerOpen,
  stateDatePicker,
  setStateDatePicker,
  acceptDatePicker,
  isShowAllTime = false,
  setIsShowAllTime,
}) => {
  const [timeUnit, setTimeUnit] = useState('year');
  const date = moment.now();
  const month = () => {
    setCreatedAtLt(moment(date).format());
    setIsShowAllTime(true);
    setCreatedAtGt(moment().subtract(1, 'month').format());
    setTypeUnit('day');
    setTimeUnit('month');
  };
  const week = () => {
    setCreatedAtLt(moment(date).format());
    setIsShowAllTime(true);
    setCreatedAtGt(moment().subtract(1, 'week').format());
    setTypeUnit('day');
    setTimeUnit('week');
  };
  const years = () => {
    setCreatedAtLt(moment(date).format());
    setIsShowAllTime(true);
    setCreatedAtGt(moment().subtract(1, 'year').format());
    setTypeUnit('month');
    setTimeUnit('year');
  };
  const allTimes = () => {
    setCreatedAtLt(moment(date).format());
    setIsShowAllTime(true);
    setCreatedAtGt(moment().subtract(10, 'years').format());
    setTypeUnit('month');
    setTimeUnit('years');
  };

  const location = useLocation();
  const pathName = location.pathname.split('/')[2];
  const { t } = useTranslation();

  return (
    <Box p={2} display="flex" flexDirection="column">
      <Box
        mb={3}
        pr={3}
        display="flex"
        flexWrap="wrap"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box display="flex" gap="5px" flexWrap="wrap" marginBottom="10px">
          <Box>
            <DateInput
              state={stateDatePicker}
              isAllTime={isShowAllTime}
              setShow={() => setIsDatePickerOpen(true)}
            />
            <DatePicker
              isOpen={isDatePickerOpen}
              setModalOpen={setIsDatePickerOpen}
              state={stateDatePicker}
              setState={setStateDatePicker}
              hasDateRange={false}
              hasDatePicker={true}
              onAccept={acceptDatePicker}
            />
          </Box>
          <FilterDateCard
            isActive={timeUnit === 'week' && isShowAllTime}
            label={t('analytics.week')}
            callback={week}
          />
          <FilterDateCard
            isActive={timeUnit === 'month' && isShowAllTime}
            label={t('analytics.month')}
            callback={month}
          />
          <FilterDateCard
            isActive={timeUnit === 'year' && isShowAllTime}
            label={t('analytics.year')}
            callback={years}
          />
          <FilterDateCard
            isActive={timeUnit === 'years' && isShowAllTime}
            label={t('analytics.allTimes')}
            callback={allTimes}
          />
        </Box>
        {pathName === 'payment' && <ChartTypeTab />}
      </Box>
      <Typography
        variant="xxSmallMedium"
        sx={{ opacity: '0.6' }}
        color={(theme) => (theme.palette.primary as ZionColor)['dark']}
      >
        {t('analytics.totalAmount')}
      </Typography>
      <Typography variant="xLarge">
        {totalAmount}
        <Typography variant="xLargeMedium"> $</Typography>
      </Typography>
    </Box>
  );
};

export default FilterTab;
