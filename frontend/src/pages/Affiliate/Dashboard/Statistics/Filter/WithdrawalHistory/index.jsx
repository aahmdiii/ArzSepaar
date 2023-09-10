import React from 'react';
import { Box, Grid } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import DateField from '../../../../../../components/DateField';
import DateRangePicker from '../../../../../../components/DateRangePicker';
import { LEVEL } from '../../../../../../configs/consts';
import CustomSelect from '../../../../../../components/CustomSelect';

export default function WithdrawalHistory() {
  return (
    <FilterContainer>
      <Grid container spacing={2}>
        <CustomInput placeHolder="Reference" label="input test" />
        <CustomInput placeHolder="Address" label="input test" />
        <CustomSelect
          options={LEVEL}
        />
        <Box marginLeft="20px" marginTop="16px">
          <DateField />
        </Box>
      </Grid>
      <DateRangePicker />
    </FilterContainer>
  );
}
