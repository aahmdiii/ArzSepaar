import React, { FC, useState } from 'react';
import {
  DateInput,
  DatePicker,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IGridSection } from '../../../core/model';
import { status } from '../../../core/constant';
import { IFilter } from '../../../core/model';
import moment from 'moment';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={3.5}>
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
  setShowDatePicker,
  isShowDatePicker,
}) => {
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };
  const [datePickerState, setDatePickerState] = useState([
    {
      startDate: new Date(moment().startOf('month').toLocaleString()),
      key: 'selection',
      endDate: new Date(),
    },
  ]);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const acceptedDatePicker = () => {
    setShowDatePicker(false);
    setInputValues({
      ...inputValues,
      created_at__gt: moment(datePickerState[0].startDate)
        .startOf('day')
        .format(),
      created_at__lt: moment(datePickerState[0].endDate).endOf('day').format(),
    });
    setIsDatePickerOpen(false);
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
            placeholder="Name"
            value={inputValues.name__icontains}
            onChange={(e) =>
              handleInputChange('name__icontains', e.target.value)
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Email"
            value={inputValues.owner__email__icontains}
            onChange={(e) =>
              handleInputChange('owner__email__icontains', e.target.value)
            }
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={status}
            value={inputValues.active}
            callback={(e) => handleInputChange('active', e)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Owner"
            value={inputValues.owner}
            onChange={(e) => handleInputChange('owner', e.target.value)}
          />
        </GridSection>
        <Grid item xs={3}>
          <DateInput
            state={datePickerState}
            isAllTime={isShowDatePicker}
            setShow={() => setIsDatePickerOpen(true)}
          />
          <DatePicker
            isOpen={isDatePickerOpen}
            setModalOpen={setIsDatePickerOpen}
            state={datePickerState}
            setState={setDatePickerState}
            hasDateRange={true}
            hasDatePicker={true}
            onAccept={acceptedDatePicker}
          />
        </Grid>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
