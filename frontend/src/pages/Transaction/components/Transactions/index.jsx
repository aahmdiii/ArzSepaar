import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@mui/material';
import Description from '../../../../components/Description';

export default function Transactions() {
  const { t } = useTranslation();
  return (
    <Box width="100%" padding="20px 20px 0 20px">
      <Box display="flex" justifyContent="space-between" flexWrap="wrap" mb="5px">
        <Typography variant="xLarge" color="grayText.primary">
          {t('transactions.transactions')}
        </Typography>
      </Box>
      <Description
        explain={t('transactions.transactionExplain')}
        help={t('transactions.learnMoreTransaction')}
      />
    </Box>
  );
}
