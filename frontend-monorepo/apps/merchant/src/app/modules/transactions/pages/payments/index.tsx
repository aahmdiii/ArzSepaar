import React, { FC, ReactNode, useState } from 'react';
import { FilterContainer, ZionSelect } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';
import {
  paymentsTransactionsCurrency,
  paymentsTransactionsFixedRate,
  paymentsTransactionsStatus,
} from '@merchant/app/modules/transactions/core/constant';
import TablePayments from '@merchant/app/modules/transactions/pages/payments/components/TablePayments';

export interface IGridContainer {
  children: ReactNode;
}

export const GridContainer: FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} sm={12} md={6} lg={6} xl={4}>
      {children}
    </Grid>
  );
};

const Payments: FC = () => {
  const { t } = useTranslation();
  const [selectBox, setSelectBox] = useState('1');
  const [selectBoxSecond, setSelectBoxSecond] = useState('1');
  const [selectBoxTriple, setSelectBoxTriple] = useState('1');
  return (
    <>
      <FilterContainer fileName="PaymentsRepost">
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <TextField placeholder={t('global.reference')} />
              </GridContainer>
              <GridContainer>
                <TextField placeholder={t('global.orderId')} />
              </GridContainer>
              <GridContainer>
                <TextField placeholder="Reference" />
              </GridContainer>
            </Grid>
          </Box>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <ZionSelect
                  options={paymentsTransactionsStatus}
                  value={selectBox}
                  callback={(e) => setSelectBox(e)}
                />
              </GridContainer>
              <GridContainer>
                <ZionSelect
                  options={paymentsTransactionsFixedRate}
                  value={selectBoxSecond}
                  callback={(e) => setSelectBoxSecond(e)}
                />
              </GridContainer>
              <GridContainer>
                <ZionSelect
                  options={paymentsTransactionsCurrency}
                  value={selectBoxTriple}
                  callback={(e) => setSelectBoxTriple(e)}
                />
              </GridContainer>
            </Grid>
          </Box>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <ZionSelect
                  options={paymentsTransactionsFixedRate}
                  value={selectBoxSecond}
                  callback={(e) => setSelectBoxSecond(e)}
                />
              </GridContainer>
              <Grid item xs={12} lg={12} xl={3}>
                <TextField placeholder="Reference" />
              </Grid>
            </Grid>
          </Box>
        </Box>
      </FilterContainer>
      <TablePayments />
    </>
  );
};

export default Payments;
