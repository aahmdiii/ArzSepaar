import React, {FC, useEffect, useState} from 'react';
import {Charts} from '@new-arzsepaar/theme-ui';
import {optionBar, optionsLine} from './core/constant';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {useMutation} from '@tanstack/react-query';
import {analyticsAPI} from '../../core/service';
import moment from 'moment/moment';
import FilterTab from '../../core/component/FilterTab';
import Box from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';

interface IChart {
  created_at?: string;
  amount: string;
}

const PaymentStatistics: FC = () => {
  const { currentShop } = useShopContext();
  const [chartType, setChartType] = useState('line');
  const [chartList, setChartList] = useState<IChart[]>([]);
  const [timeUnit, setTimeUnit] = useState('year');
  const date = moment.now();
  const [createdAtGt, setCreatedAtGt] = useState('');
  const [createdAtLt, setCreatedAtLt] = useState('');
  const [typeUnit, setTypeUnit] = useState('month');
  const [isShowAllTime, setIsShowAllTime] = useState(true);
  const { mutate: getDailyDeposit } = useMutation(analyticsAPI.useDailyDeposit);
  const { mutate: getMonthlyDeposit } = useMutation(
    analyticsAPI.useMonthlyDeposits
  );
  const getMonthly = () => {
    getMonthlyDeposit(
      {
        id: currentShop?.id,
        params: {
          created_at__gt: createdAtGt,
          created_at__lt: createdAtLt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setChartList(data.results);
        },
      }
    );
  };

  const getDaily = () => {
    getDailyDeposit(
      {
        id: currentShop?.id,
        params: {
          created_at__gt: createdAtGt,
          created_at__lt: createdAtLt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setChartList(data.results);
        },
      }
    );
  };

  useEffect(() => {
    setCreatedAtGt(moment().subtract(1, 'year').format('YYYY-MM-DD'));
    setCreatedAtLt(moment(date).format('YYYY-MM-DD'));
  }, []);

  useEffect(() => {
    if (typeUnit === 'day') {
      getDaily();
    } else {
      getMonthly();
    }
  }, [createdAtGt, createdAtLt]);

  useEffect(() => {
    setIsShowAllTime(true);
  }, [typeUnit]);

  const xAxisData: any = [];
  const yAxisData: any = [];
  chartList.forEach((i: IChart) => {
    xAxisData.push(moment(i.created_at).format('ll'));
    yAxisData.push(i.amount);
  });

  let total = 0;

  function TotalAmount (i: IChart) {
    total += parseInt(i.amount, 10);
  }

  chartList?.map((i) => TotalAmount(i));
  const [datePickerField, setDatePickerField] = useState<string[]>([]);
  const acceptedDatePicker = () => {
    if (datePickerField.length > 0) {
      setIsShowAllTime(false);
      const start = moment(datePickerField[0].toString()).startOf('day').format();
      setCreatedAtGt(start);
      const end = moment(datePickerField[1].toString()).endOf('day').format();
      setCreatedAtLt(end);
    } else {
     resetDatePicker();
    }
  };

  const resetDatePicker = () => {
    setTimeUnit('years');
    setIsShowAllTime(true);
    setDatePickerField([]);
    setCreatedAtGt('');
    setCreatedAtGt('');
  }

  return (
    <Box padding="20px">
      <FilterTab
        totalAmount={total}
        setCreatedAtGt={setCreatedAtGt}
        setCreatedAtLt={setCreatedAtLt}
        setTypeUnit={setTypeUnit}
        resetDatePicker={resetDatePicker}
        setStateDatePicker={setDatePickerField}
        stateDatePicker={datePickerField}
        acceptDatePicker={acceptedDatePicker}
        isShowAllTime={isShowAllTime}
        setIsShowAllTime={setIsShowAllTime}
        setChartType={setChartType}
        chartType={chartType}
        setTimeUnit={setTimeUnit}
        timeUnit={timeUnit}
      />
      {chartType === 'bar' ? (
        <Box
          borderRadius="8px"
          sx={{
            backgroundColor: (theme) =>
              (theme.palette.secondary as ArzSepaarColor)['300'],
          }}
        >
          <Charts
            variant="line"
            option={optionsLine}
            yAxis={yAxisData}
            xAxis={xAxisData}
          />
        </Box>
      ) : (
        <Box
          borderRadius="8px"
          sx={{
            backgroundColor: (theme) =>
              (theme.palette.secondary as ArzSepaarColor)['300'],
          }}
        >
          <Charts
            variant="bar"
            option={optionBar}
            yAxis={yAxisData}
            xAxis={xAxisData}
          />
        </Box>
      )}
    </Box>
  );
};

export default PaymentStatistics;
