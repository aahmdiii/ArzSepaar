import React, {FC, useState} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {
  paymentsTransactionsCurrency,
  paymentsTransactionsFixedRate,
  paymentsTransactionsStatus
} from '@merchant/src/app/modules/transactions/core/constant';
import {GridContainer} from '@merchant/src/app/modules/transactions/pages/payments';
import TableConversions from '@merchant/src/app/modules/transactions/pages/conversions/components/TableConversions';


const Conversions:FC = () => {
  const [selectBox, setSelectBox] = useState('1');
  const [selectBoxSecond, setSelectBoxSecond] = useState('1');
  const [selectBoxTriple, setSelectBoxTriple] = useState('1');
  return (
    <>
      <FilterContainer fileName='PaymentsRepost' >
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <ZionSelect options={paymentsTransactionsStatus} value={selectBox} callback={(e) => setSelectBox(e)} />
              </GridContainer>
              <GridContainer>
                <ZionSelect options={paymentsTransactionsFixedRate} value={selectBoxSecond} callback={(e)=> setSelectBoxSecond(e)} />
              </GridContainer>
              <GridContainer>
                <ZionSelect options={paymentsTransactionsCurrency} value={selectBoxTriple} callback={(e) => setSelectBoxTriple(e)} />
              </GridContainer>
            </Grid>
          </Box>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <ZionSelect options={paymentsTransactionsFixedRate} value={selectBoxSecond} callback={(e)=> setSelectBoxSecond(e)} />
              </GridContainer>
              <Grid item xs={12} lg={12} xl={3}>
                <TextField placeholder="Reference" />
              </Grid>
            </Grid>
          </Box>
        </Box>
      </FilterContainer>
      <TableConversions />
    </>
  )
}

export default Conversions;
