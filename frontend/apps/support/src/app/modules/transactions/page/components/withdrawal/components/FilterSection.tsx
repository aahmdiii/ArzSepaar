import React, { FC } from 'react';
import {
  DateSelect,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IFilterWithdrawal, IGridSection } from '../../../../core/model';
import { typeWithdrawal, statusWithdrawal } from '../../../../core/constant';
import moment from 'moment';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} lg={5} xl={3.5}>
      {children}
    </Grid>
  );
};

const FilterSection: FC<IFilterWithdrawal> = ({
  inputValues,
  setInputValues,
  closeFilter,
  isLoading,
  totalCount,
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
          <TextField
            placeholder="Reference"
            value={inputValues.reference__icontains}
            onChange={(e) =>
              handleInputChange('reference__icontains', e.target.value)
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Address"
            value={inputValues.address__icontains}
            onChange={(e) =>
              handleInputChange('address__icontains', e.target.value)
            }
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
        <GridSection>
          <ZionSelect
            options={statusWithdrawal}
            value={inputValues.status}
            callback={(e) => handleInputChange('status', e)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={typeWithdrawal}
            value={inputValues.type}
            callback={(e) => handleInputChange('type', e)}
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
