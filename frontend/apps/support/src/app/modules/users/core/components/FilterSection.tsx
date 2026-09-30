import React, {FC} from 'react';
import {
  DateSelect,
  FilterContainer,
  ArzSepaarSelect,
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {IFilter} from '../model';
import {status} from '../constant';
import moment from 'moment/moment';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';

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
              HandleInputChange({ field: 'email__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Fisrt name"
            value={inputValues.first_name__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'first_name__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Last name"
            value={inputValues.last_name__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'last_name__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <ArzSepaarSelect
            options={status}
            value={inputValues.status}
            callback={(e) => HandleInputChange({ field: 'status', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <DateSelect
            applySelectDatePicker={acceptedDatePicker}
            resetSelectDatePicker={resetDatePicker}
            setDatePicker={setDatePickerState}
            datePickerVal={datePickerState}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
