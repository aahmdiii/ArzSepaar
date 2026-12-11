import React, { FC } from 'react';
import {
  DateSelect,
  FilterContainer,
  ArzSepaarSelect,
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import { IFilterConversion } from '../../../../core/model';
import { statusConversion, typeConversion } from '../../../../core/constant';
import TextField from '@mui/material/TextField';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import AcceptedDatePicker from '@support/core/components/accepted-date-picker/AcceptedDatePicker';
import ResetDatePicker from '@support/core/components/reset-date-picker/ResetDatePicker';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';
import { mock } from '@support/core/constant/Mock';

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
          <ArzSepaarSelect
            options={statusConversion}
            value={inputValues.status}
            callback={(e) => HandleInputChange({ field: 'status', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ArzSepaarSelect
            options={typeConversion}
            value={inputValues.type}
            callback={(e) => HandleInputChange({ field: 'type', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop ID"
            value={
              inputValues.preliminary_transaction__shop
            }
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'preliminary_transaction__shop',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <ArzSepaarSelect
            options={mock}
            value={inputValues.preliminary_transaction__shop__mock}
            callback={(e) => HandleInputChange({ field: 'preliminary_transaction__shop__mock', value: e, setInputValues, inputValues })}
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
