import React, { FC, useState } from 'react';
import {
  DateInput,
  DatePicker,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IFilter, IGridSection } from '../model';
import { status } from '../constant';
import moment from 'moment/moment';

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
      date_joined__gt: moment(datePickerState[0].startDate)
        .startOf('day')
        .format(),
      date_joined__lt: moment(datePickerState[0].endDate).endOf('day').format(),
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
