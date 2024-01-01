import React, {FC} from 'react';
import {
  DateSelect,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {IFilter, IGridSection} from '../model';
import {status} from '../constant';
import moment from 'moment/moment';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid item xs={12} lg={5} xl={3.5}>
      {children}
    </Grid>
  );
};

const FilterSection: FC<IFilter> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
  datePickerState,
  setDatePickerState
}) => {
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({...inputValues, [field]: value});
  };

  const acceptedDatePicker = () => {
    setInputValues({
      ...inputValues,
      date_joined__gt: moment(datePickerState[0]?.toString())
        .startOf('day')
        .format(),
      date_joined__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
    });
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setInputValues({
      ...inputValues,
      date_joined__gt: '',
      date_joined__lt: '',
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
            placeholder="Email"
            value={inputValues.email__icontains}
            onChange={(e) =>
              handleInputChange('email__icontains', e.target.value)
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Fisrt name"
            value={inputValues.first_name__icontains}
            onChange={(e) =>
              handleInputChange('first_name__icontains', e.target.value)
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Last name"
            value={inputValues.last_name__icontains}
            onChange={(e) =>
              handleInputChange('last_name__icontains', e.target.value)
            }
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={status}
            value={inputValues.status}
            callback={(e) => handleInputChange('status', e)}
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
