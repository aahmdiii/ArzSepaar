import React from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CurrencyFormatter from '../../../helpers/currency-formatter';

export default function TotalAmount({ data, loading }) {
  let total = 0;
  function totalAmount(i) {
    (total += parseInt(i.sum, 10));
  }
  data?.map((i) => totalAmount(i));
  const { t } = useTranslation();
  return (
    <Box display="flex" flexDirection="column" width="calc(100% - 3rem)">
      <Typography variant="xxSmallMedium" color="grayText.primary" sx={{ opacity: '0.6' }} margin="20px 0 2px 0">{t('analytics.totalAmount')}</Typography>
      {
        loading
          ? <Skeleton variant="text" animation="wave" />
          : (
            <Box display="flex" alignItems="center">
              <Typography variant="xLarge" color="grayText.primary" margin="2px 0 10px 0">{CurrencyFormatter(total, 'en-US')}</Typography>
              <Typography variant="xLargeMedium" color="grayText.primary" margin="2px 0 10px 0">$</Typography>
            </Box>
          )
      }
    </Box>
  );
}
