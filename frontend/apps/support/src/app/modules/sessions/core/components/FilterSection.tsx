import React, { FC } from 'react';
import {DateSelect, FilterContainer} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IFilter } from '../model';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import AcceptedDatePicker from '@support/core/components/accepted-date-picker/AcceptedDatePicker';
import ResetDatePicker from '@support/core/components/reset-date-picker/ResetDatePicker';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';

const FilterSection: FC<IFilter> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  totalCount,
  closeFilter,
  datePickerState,
  setDatePickerState
}) => {
  return (
    <FilterContainer
      isExport={false}
      apply={apply}
      isLoading={isLoading}
      totalCount={totalCount}
      closeFilter={closeFilter}
    >
      <Grid container gap={1}>
        <GridSection>
          <TextField
            placeholder="IP"
            value={inputValues.ip_address__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'ip_address__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <DateSelect
            applySelectDatePicker={() => AcceptedDatePicker(setInputValues, datePickerState, inputValues)}
            resetSelectDatePicker={() => ResetDatePicker(setInputValues, datePickerState, inputValues)}
            setDatePicker={setDatePickerState}
            datePickerVal={datePickerState}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
