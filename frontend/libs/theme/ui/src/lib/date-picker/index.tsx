import React, {FC, useEffect, useState} from 'react';
// import 'react-date-range/dist/styles.css';
// import 'react-date-range/dist/theme/default.css';
// import { DateRange, DefinedRange } from 'react-date-range';
import OutlinedInput from '@mui/material/OutlinedInput';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import ArzSepaarModal from '../modal';
import {IDatePicker, StateType} from './model';
import {InputsContainer} from './styled';
import './style.css';

const DatePicker: FC<IDatePicker> = ({
                                       isOpen,
                                       setModalOpen,
                                       onCloseModal,
                                       maxWidth,
                                       minWidth,
                                       state,
                                       setState,
                                       onAccept,
                                       hasDateRange,
                                       hasDatePicker,
                                       setDatePickerMode,
                                     }) => {
  const [dateStyle, setDateStyle] = useState(hasDateRange);
  useEffect(() => {
    if (!hasDatePicker)
      if (!hasDateRange) {
        if (setDatePickerMode) {
          setDatePickerMode(true);
        }
      }
  }, []);
  const styleChanger = () => {
    setDateStyle(!dateStyle);
  };
  const dateRenderer = (date: Date) => {
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
  };

  const startDateRenderer = () => {
    const date = state[0].startDate ?? state[0].endDate;
    if (date !== undefined) {
      return dateRenderer(date);
    }
    return '';
  };

  const onCloseAction = () => {
    setModalOpen(false);
    if (onCloseModal) {
      onCloseModal();
    }
  };
  const endDateRenderer = () => {
    const date = state[0].endDate;
    if (date !== undefined) {
      return dateRenderer(date);
    }
    return '';
  };
  const Ranger = () => {
    return (
      <InputsContainer>
        <OutlinedInput
          id="outlined-adornment-weight"
          size="small"
          value={startDateRenderer()}
          disabled
          sx={{
            '& input': {
              cursor: 'not-allowed !important',
            },
          }}
        />
        <OutlinedInput
          id="outlined-adornment-weight"
          size="small"
          value={endDateRenderer()}
          disabled
          sx={{
            '& input': {
              cursor: 'not-allowed !important',
            },
          }}
        />
      </InputsContainer>
    );
  };
  return (
    <ArzSepaarModal
      isOpen={isOpen}
      setIsOpen={setModalOpen}
      onClose={onCloseAction}
      maxWidth={maxWidth}
      minWidth={minWidth}
    >
      <Box>
        <Ranger/>
        {dateStyle && hasDateRange ? (
          <Box width="100%">
            {/*<DefinedRange*/}
            {/*  ranges={state}*/}
            {/*  onChange={(item) => setState([item.selection as StateType])}*/}
            {/*  inputRanges={[]}*/}
            {/*  rangeColors={['#65B567']}*/}
            {/*/>*/}
          </Box>
        ) : (
          !dateStyle &&
          hasDatePicker && (
            <Box width="100%" display="flex" justifyContent="center">
              {/*<DateRange*/}
              {/*  ranges={state}*/}
              {/*  onChange={(item) => setState([item.selection as StateType])}*/}
              {/*  weekStartsOn={5}*/}
              {/*  showDateDisplay={false}*/}
              {/*  retainEndDateOnFirstSelection={false}*/}
              {/*  maxDate={new Date()}*/}
              {/*  minDate={new Date('2022-1-1')}*/}
              {/*  rangeColors={['#65B567']}*/}
              {/*/>*/}
            </Box>
          )
        )}
        <Box display={'flex'} justifyContent={'space-between'}>
          {hasDateRange && hasDatePicker && dateStyle ? (
            <Button variant="outlined" onClick={styleChanger}>
              DatePicker
            </Button>
          ) : (
            hasDatePicker &&
            hasDateRange &&
            !dateStyle && (
              <Button variant="outlined" onClick={styleChanger}>
                DateRange
              </Button>
            )
          )}
          <Button variant="contained" color="success" onClick={onAccept}>
            Accept
          </Button>
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

DatePicker.displayName = 'DatePicker';

export default DatePicker;
