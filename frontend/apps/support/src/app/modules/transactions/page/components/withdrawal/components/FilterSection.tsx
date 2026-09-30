import React, { FC } from 'react';
import {
  DateSelect,
  FilterContainer,
  ArzSepaarSelect,
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IFilterWithdrawal } from '../../../../core/model';
import { typeWithdrawal, statusWithdrawal } from '../../../../core/constant';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import AcceptedDatePicker from '@support/core/components/accepted-date-picker/AcceptedDatePicker';
import ResetDatePicker from '@support/core/components/reset-date-picker/ResetDatePicker';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';
import { mock } from '@support/core/constant/Mock';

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
              HandleInputChange({ field: 'reference__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Address"
            value={inputValues.address__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'address__icontains', value: e.target.value, setInputValues, inputValues })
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
            options={statusWithdrawal}
            value={inputValues.status}
            callback={(e) => HandleInputChange({ field: 'status', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ArzSepaarSelect
            options={typeWithdrawal}
            value={inputValues.type}
            callback={(e) => HandleInputChange({ field: 'type', value: e, setInputValues, inputValues })}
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
