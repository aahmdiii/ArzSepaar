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

const CurrencyStatistics: FC = () => {
  const [dailyCurrenciesList, setDailyCurrenciesList] = useState<
    IDataPercentage[]
  >([]);
  const { currentShop } = useShopContext();
  const { mutate: getDailyCurrenciesDeposit, isLoading } = useMutation(
    analyticsAPI.useDailyCurrenciesDeposit
  );

  useEffect(() => {
    getDailyCurrenciesDeposit(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          setDailyCurrenciesList(data.results);
        },
      }
    );
  }, []);
  let total = 0;

  function TotalAmount (i: { amount?: string | number }) {
    if (i.amount !== undefined && typeof i.amount !== 'undefined') {
      total += parseInt(i.amount.toString(), 10);
    }
  }

  dailyCurrenciesList?.map((i) => TotalAmount(i));
  const { t } = useTranslation();

  return (
    <>
      <Box p={3} paddingBottom="0" display="flex" flexDirection="column">
        <Typography
          variant="xxSmallMedium"
          sx={{ opacity: '0.6' }}
          color={(theme) => (theme.palette.primary as ZionColor)['dark']}
        >
          {t('analytics.totalAmount')}
        </Typography>
        <Typography variant="xLarge">{total}$</Typography>
        <MultiPercentage data={dailyCurrenciesList} />
      </Box>
      <Divider />
      <TableCurrency data={dailyCurrenciesList} isLoading={isLoading} />
    </>
  );
};

export default CurrencyStatistics;
