import React, { FC } from 'react';
import {
  DateSelect,
  FilterContainer,
  ArzSepaarSelect,
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { status } from '../../../core/constant';
import { IFilter } from '../../../core/model';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import AcceptedDatePicker from '@support/core/components/accepted-date-picker/AcceptedDatePicker';
import ResetDatePicker from '@support/core/components/reset-date-picker/ResetDatePicker';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';
import { mock } from '@support/core/constant/Mock';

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
            placeholder="Name"
            value={inputValues.name__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'name__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Email"
            value={inputValues.owner__email__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'owner__email__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <ArzSepaarSelect
            options={status}
            value={inputValues.active}
            callback={(e) => HandleInputChange({ field: 'active', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Owner"
            value={inputValues.owner}
            onChange={(e) => HandleInputChange({ field: 'owner', value: e.target.value, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ArzSepaarSelect
            options={mock}
            value={inputValues.mock}
            callback={(e) => HandleInputChange({ field: 'mock', value: e, setInputValues, inputValues })}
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
