import React, { FC, useEffect, useState } from 'react';
import { MultiPercentage } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TableCurrency from './core/components/TableCurrency';
import { useMutation } from '@tanstack/react-query';
import { analyticsAPI } from '../../core/service';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { IDataPercentage } from '@merchant/app/modules/analytics/core/model';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ZionColor } from '@mui/material/styles/createPalette';
import Divider from '@mui/material/Divider';
import FilterTab from '@merchant/app/modules/analytics/core/component/FilterTab';
import moment from 'moment';

const CurrencyStatistics: FC = () => {
  const [dailyCurrenciesList, setDailyCurrenciesList] = useState<
    IDataPercentage[]
  >([]);
  const { currentShop } = useShopContext();
  const { mutate: getDailyCurrenciesDeposit, isLoading } = useMutation(
    analyticsAPI.useDailyCurrenciesDeposit
  );
  const [createdAtGt, setCreatedAtGt] = useState('');
  const [createdAtLt, setCreatedAtLt] = useState('');
  const [isShowAllTime, setIsShowAllTime] = useState(true);
  const [typeUnit, setTypeUnit] = useState('month');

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
        onSuccess: ({ data }) => {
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
  const { t } = useTranslation();
  const date = moment.now();
  useEffect(() => {
    setCreatedAtGt(moment().subtract(1, 'year').format('YYYY-MM-DD'));
    setCreatedAtLt(moment(date).format('YYYY-MM-DD'));
  }, []);

  dailyCurrenciesList?.map((i) => TotalAmount(i));
  const [openModalDatePickerRange, setOpenModalDAtePrickerRange] =
    useState(false);
  const [datePickerField, setDatePickerField] = useState([
    {
      startDate: new Date(moment().startOf('month').toLocaleString()),
      key: 'selection',
      endDate: new Date(),
    },
  ]);
  const acceptedDatePicker = () => {
    setIsShowAllTime(false);
    const start = moment(datePickerField[0].startDate).startOf('day').format();
    setCreatedAtGt(start);
    const end = moment(datePickerField[0].endDate).endOf('day').format();
    setCreatedAtLt(end);
    setOpenModalDAtePrickerRange(false);
  };

  return (
    <>
      <Box p={3} paddingBottom="0" display="flex" flexDirection="column">
        <FilterTab
          totalAmount={total}
          setCreatedAtGt={setCreatedAtGt}
          setCreatedAtLt={setCreatedAtLt}
          isDatePickerOpen={openModalDatePickerRange}
          setIsDatePickerOpen={setOpenModalDAtePrickerRange}
          setStateDatePicker={setDatePickerField}
          stateDatePicker={datePickerField}
          acceptDatePicker={acceptedDatePicker}
          isShowAllTime={isShowAllTime}
          setIsShowAllTime={setIsShowAllTime}
          setTypeUnit={setTypeUnit}
        />
        <MultiPercentage data={dailyCurrenciesList} />
      </Box>
      <Divider />
      <TableCurrency data={dailyCurrenciesList} isLoading={isLoading} />
    </>
  );
};

export default CurrencyStatistics;
