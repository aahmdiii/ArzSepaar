import React, { FC } from 'react';
import {
  DateSelect,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import { IGridSection, IFilterConversion } from '../../../../core/model';
import { statusConversion, typeConversion } from '../../../../core/constant';
import moment from 'moment';
import TextField from '@mui/material/TextField';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} lg={5} xl={3.5}>
      {children}
    </Grid>
  );
};

const FilterSection: FC<IFilterConversion> = ({
  closeFilter,
  totalCount,
  isLoading,
  inputValues,
  setInputValues,
  apply,
  datePickerState,
  setDatePickerState
}) => {
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };
  const acceptedDatePicker = () => {
    setInputValues({
      ...inputValues,
      created_at__gt: moment(datePickerState[0]?.toString())
        .startOf('day')
        .format(),
      created_at__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
    });
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setInputValues({
      ...inputValues,
      created_at__gt: '',
      created_at__lt: '',
    });
  };
  return (
    <FilterContainer
      isExport={false}
      apply={apply}
      isLoading={isLoading}
      closeFilter={closeFilter}
      totalCount={totalCount}
    >
      <Grid container gap={1}>
        <GridSection>
          <ZionSelect
            options={statusConversion}
            value={inputValues.status}
            callback={(e) => handleInputChange('status', e)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={typeConversion}
            value={inputValues.type}
            callback={(e) => handleInputChange('type', e)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop ID"
            value={
              inputValues.preliminary_transaction__shop
            }
            onChange={(e) =>
              handleInputChange(
                'preliminary_transaction__shop',
                e.target.value
              )
            }
          />
        </GridSection>
        <Grid item xs={12} lg={5} xl={3.5}>
          <DateSelect
            applySelectDatePicker={acceptedDatePicker}
            resetSelectDatePicker={resetDatePicker}
            setDatePicker={setDatePickerState}
            datePickerVal={datePickerState}
          />
        </Grid>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
