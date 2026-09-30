import React, { FC } from 'react';
import Box from '@mui/material/Box';
import FilterDateCard from '../component/FilterDateCard';
import ChartTypeTab from '../component/ChartTypeTab';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import {useLocation} from 'react-router-dom';
import moment from 'moment/moment';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import {DateSelect} from '@new-arzsepaar/theme-ui';
import {Separator} from '@new-arzsepaar/theme-ui';

export type StateType = {
  color?: string;
  startDate: Date;
  key: string;
  endDate: Date;
};

export interface IFilterTab {
  totalAmount?: string | number;
  resetDatePicker: () => void;
  setCreatedAtGt: (e: string) => void;
  setCreatedAtLt: (e: string) => void;
  setTypeUnit: (e: string) => void;
  stateDatePicker: string[];
  setStateDatePicker: React.Dispatch<React.SetStateAction<string[]>>;
  setChartType?: React.Dispatch<React.SetStateAction<string>>;
  chartType?: string,
  acceptDatePicker: () => void;
  isShowAllTime: boolean;
  setIsShowAllTime: (event: boolean) => void;
  setTimeUnit: React.Dispatch<React.SetStateAction<string>>
  timeUnit: string
}

const FilterTab: FC<IFilterTab> = ({
  totalAmount,
  setTypeUnit,
  setCreatedAtLt,
  setCreatedAtGt,
  resetDatePicker,
  stateDatePicker,
  setStateDatePicker,
  acceptDatePicker,
  isShowAllTime = false,
  setIsShowAllTime,
  setChartType,
  chartType,
  timeUnit,
  setTimeUnit
}) => {
  // const [timeUnit, setTimeUnit] = useState('year');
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
          <Box width="250px">
            <DateSelect
              applySelectDatePicker={acceptDatePicker}
              resetSelectDatePicker={resetDatePicker}
              setDatePicker={setStateDatePicker}
              datePickerVal={stateDatePicker}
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
        {!pathName && <ChartTypeTab chartType={chartType} setChartType={setChartType} />}
      </Box>
      <Typography
        variant="xxSmallMedium"
        sx={{ opacity: '0.6' }}
        color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
      >
        {t('analytics.totalAmount')}
      </Typography>
      <Typography variant="xLarge">
        {Separator(totalAmount)}
        <Typography variant="xLargeMedium"> $</Typography>
      </Typography>
    </Box>
  );
};

export default FilterTab;
