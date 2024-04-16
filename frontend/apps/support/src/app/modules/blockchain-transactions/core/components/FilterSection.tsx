import React, { FC } from 'react';
import {
  DateSelect,
  FilterContainer,
  ZionSelect
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { type } from '../../core/constant';
import { IFilter } from '../../core/model';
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
      <Grid container gap={1.5}>
        <GridSection>
          <TextField
            placeholder="Transaction hash"
            value={inputValues.transaction_hash}
            onChange={(e) =>
              HandleInputChange({ field: 'transaction_hash', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={type}
            value={inputValues.type}
            callback={(e) => HandleInputChange({ field: 'type', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop"
            value={
              inputValues.transaction_request__preliminary_transaction__shop
            }
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'transaction_request__preliminary_transaction__shop',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={mock}
            value={inputValues.transaction_request__preliminary_transaction__shop__mock}
            callback={(e) => HandleInputChange({
              field: 'transaction_request__preliminary_transaction__shop__mock',
              value: e,
              setInputValues,
              inputValues
            })}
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
