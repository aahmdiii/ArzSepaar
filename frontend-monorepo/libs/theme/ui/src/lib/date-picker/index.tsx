import React, { FC, useEffect, useState } from 'react';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { DateRange, DefinedRange } from 'react-date-range';
import OutlinedInput from '@mui/material/OutlinedInput';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import ZionModal from '../modal';
import { IDatePicker, StateType } from './model';
import { InputsContainer } from './styled';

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
  useEffect(() => {
    console.log(isOpen, 'isOpen');
  }, [isOpen]);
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
    <ZionModal
      isOpen={isOpen}
      setIsOpen={setModalOpen}
      onClose={onCloseAction}
      maxWidth={maxWidth}
      minWidth={minWidth}
    >
      <Box>
        <Ranger />
        {dateStyle && hasDateRange ? (
          <DefinedRange
            ranges={state}
            onChange={(item) => setState([item.selection as StateType])}
            inputRanges={[]}
          />
        ) : (
          !dateStyle &&
          hasDatePicker && (
            <Box width={'100%'}>
              <DateRange
                ranges={state}
                onChange={(item) => setState([item.selection as StateType])}
                weekStartsOn={6}
                showDateDisplay={false}
                retainEndDateOnFirstSelection={false}
                maxDate={new Date()}
                minDate={new Date('2022-1-1')}
              />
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
    </ZionModal>
  );
};

DatePicker.displayName = 'DatePicker';

export default DatePicker;
