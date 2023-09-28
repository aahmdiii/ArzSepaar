import React from 'react';
import { Box, Grid } from '@mui/material';
import FilterContainer from '../../../components/FilterContainer';
import CustomInput from '../../../components/CustomInput';
import CustomSelect from '../../../components/CustomSelect';
import { LEVEL } from '../../../configs/consts';
import DateField from '../../../components/DateField';
import DateRangePicker from '../../../components/DateRangePicker';

export default function Filter() {
  return (
    <FilterContainer>
      <Grid container spacing={2}>
        <CustomInput placeHolder="Email" />
        <CustomSelect options={LEVEL} />
        <Box marginLeft="20px" marginTop="16px">
          <DateField />
        </Box>
      </Grid>
      <DateRangePicker
        hasDatePicker
        hasDateRange
      />
    </FilterContainer>
  );
}
