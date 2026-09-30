import React, {FC, useEffect, useState} from 'react';
import {MultiPercentage} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import TableCurrency from './core/components/TableCurrency';
import {useMutation} from '@tanstack/react-query';
import {analyticsAPI} from '../../core/service';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {IDataPercentage} from '@merchant/app/modules/analytics/core/model';
import {useTranslation} from 'react-i18next';
import Divider from '@mui/material/Divider';
import FilterTab from '@merchant/app/modules/analytics/core/component/FilterTab';
import moment from 'moment-timezone';
import currencyInfo from '@merchant/core/constant/curency-info';

const CurrencyStatistics: FC = () => {
  const [dailyCurrenciesList, setDailyCurrenciesList] = useState<
    IDataPercentage[]
  >([]);
  const {currentShop} = useShopContext();
  const {mutate: getDailyCurrenciesDeposit, isLoading} = useMutation(
    analyticsAPI.useDailyCurrenciesDeposit
  );
  const [createdAtGt, setCreatedAtGt] = useState('');
  const [createdAtLt, setCreatedAtLt] = useState('');
  const [isShowAllTime, setIsShowAllTime] = useState(true);
  const [timeUnit, setTimeUnit] = useState('year');

  useEffect(() => {
    getDailyCurrenciesDeposit(
      {
        id: currentShop?.id,
        params: {
          created_at__gt: createdAtGt,
          created_at__lt: createdAtLt,
        },
      },
      {
        onSuccess: ({data}) => {
          setDailyCurrenciesList(data.results);
        },
      }
    );
  }, [createdAtGt, createdAtLt]);

  let total = 0;

  function TotalAmount (i: { amount?: string | number }) {
    if (i.amount !== undefined && typeof i.amount !== 'undefined') {
      total += parseInt(i.amount.toString(), 10);
    }
  }

  dailyCurrenciesList?.map((i) => TotalAmount(i));
  const {t} = useTranslation();
  const date = moment.now();
  useEffect(() => {
    setCreatedAtGt(moment().subtract(1, 'year').format('YYYY-MM-DD'));
    setCreatedAtLt(moment(date).format('YYYY-MM-DD'));
  }, []);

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
    <>
      <Box p={3} paddingBottom="0" display="flex" flexDirection="column">
        <FilterTab
          totalAmount={total}
          setCreatedAtGt={setCreatedAtGt}
          setCreatedAtLt={setCreatedAtLt}
          resetDatePicker={resetDatePicker}
          setStateDatePicker={setDatePickerField}
          stateDatePicker={datePickerField}
          acceptDatePicker={acceptedDatePicker}
          isShowAllTime={isShowAllTime}
          setIsShowAllTime={setIsShowAllTime}
          setTypeUnit={() => null}
          timeUnit={timeUnit}
          setTimeUnit={setTimeUnit}
        />
        <MultiPercentage data={dailyCurrenciesList} currencyList={currencyInfo}/>
      </Box>
      <Divider/>
      <TableCurrency data={dailyCurrenciesList} isLoading={isLoading}/>
    </>
  );
};

export default CurrencyStatistics;
