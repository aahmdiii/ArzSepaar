import React, { FC, useEffect, useState } from 'react';
import { Charts } from '@new-zion/theme-ui';
import { useLocation } from 'react-router-dom';
import { optionBar, optionsLine } from './core/constant';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { useMutation } from '@tanstack/react-query';
import { analyticsAPI } from '../../core/service';
import moment from 'moment/moment';
import FilterTab from '../../core/component/FilterTab';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';

interface IChart {
  created_at?: string;
  amount: string;
}

const PaymentStatistics: FC = () => {
  const location = useLocation();
  const { currentShop } = useShopContext();
  const chartType = location.pathname.split('/')[3];
  const [chartList, setChartList] = useState<IChart[]>([]);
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
  const [ openModalDatePickerRange, setOpenModalDAtePrickerRange ] = useState(false);
  const [datePickerField, setDatePickerField] = useState([
    {
      startDate: new Date(moment().startOf('month').toLocaleString()),
      key: 'selection',
      endDate: new Date(),
    },
  ]);
  const acceptedDatePicker = () => {
    setIsShowAllTime(false);
    const start = moment
      .utc(datePickerField[0].startDate)
      .startOf('day')
      .format('YYYY-MM-DD')
    setCreatedAtGt(start);
    const end = moment
      .utc(datePickerField[0].endDate)
      .endOf('day')
      .format('YYYY-MM-DD')
    setCreatedAtLt(end)
    setOpenModalDAtePrickerRange(false);
  };

  return (
    <Box padding="20px">
      <FilterTab
        totalAmount={total}
        setCreatedAtGt={setCreatedAtGt}
        setCreatedAtLt={setCreatedAtLt}
        setTypeUnit={setTypeUnit}
        isDatePickerOpen={openModalDatePickerRange}
        setIsDatePickerOpen={setOpenModalDAtePrickerRange}
        setStateDatePicker={setDatePickerField}
        stateDatePicker={datePickerField}
        acceptDatePicker={acceptedDatePicker}
        isShowAllTime={isShowAllTime}
      />
      {chartType === 'bar' ? (
        <Box
          borderRadius="8px"
          sx={{
            backgroundColor: (theme) =>
              (theme.palette.secondary as ZionColor)['300'],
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
              (theme.palette.secondary as ZionColor)['300'],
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
