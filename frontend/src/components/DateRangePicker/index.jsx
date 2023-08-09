/* eslint-disable */
import React, {useEffect, useState} from 'react';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { DateRange, DefinedRange } from 'react-date-range';
import {
  OutlinedInput,
  Button,
  Box,
} from '@mui/material';
import Modals from "../../pages/Panel/Modal";
import styles from './index.module.scss';

export default function DateRangePicker({
  open,
  setModalOpen,
  handleCloseModal,
  maxWidth,
  minWidth,
  state,
  setState,
  onAccept,
  hasDateRange,
  hasDatePicker,
}) {
  const [dateStyle, setDateStyle] = useState(!!hasDateRange)
  useEffect(()=> {
    if (hasDatePicker === false)
      if (hasDateRange === false)
      {
        hasDatePicker = true;
      }
  }, [])
  const styleChanger = ()=> {
    setDateStyle(!dateStyle)
  }
  const startDateRenderer = () => {
    if (
      state[0].startDate !== 'NaN' &&
      state[0].startDate !== undefined
    ) return `${
      state[0].startDate.getFullYear()
    }/${
      state[0].startDate.getMonth() + 1
    }/${
      state[0].startDate.getDate()
    }`;
  return `${
    state[0].endDate.getFullYear()
  }/${
    state[0].endDate.getMonth() + 1
  }/${
    state[0].endDate.getDate()
  }`;
  };
  // eslint-disable-next-line consistent-return
  const endDateRenderer = () => {
    if (state[0].endDate !== 'NaN') return `${
      state[0].endDate.getFullYear()
    }/${
      state[0].endDate.getMonth() + 1
    }/${
      state[0].endDate.getDate()
    }`;
  };
  const Ranger = ()=> {
    return (
      <div className={styles.inputsContainer}>
        <OutlinedInput
          id="outlined-adornment-weight"
          size="small"
          value={startDateRenderer()}
          sx={{
            '& input': {
              cursor: 'not-allowed !important'
            }
          }}
        />
        <OutlinedInput
          id="outlined-adornment-weight"
          size="small"
          value={endDateRenderer()}
          sx={{
            '& input': {
              cursor: 'not-allowed !important'
            }
          }}
        />
      </div>
    )
  }
  return (
    <Modals
      open={open}
      setModalOpen={setModalOpen}
      handleClose={()=> handleCloseModal(false)}
      maxWidth={maxWidth}
      minWidth={minWidth}
      className={styles.datePickerModal}
    >
      <Box component="div" className={styles.container}>
        <Ranger />
        {(dateStyle === true && hasDateRange === true) ? (
          <DefinedRange
            className={styles.wrapper}
            showDateDisplay
            ranges={state}
            weekStartsOn={6}
            onChange={(item) => setState([item.selection])}
            inputRanges={[]}
          />
        ) : (dateStyle === false && hasDatePicker === true) && (
          <div className={styles.calcWrapper}>
            <DateRange
              className={styles.wrapper}
              ranges={state}
              onChange={(item) => setState([item.selection])}
              weekStartsOn={6}
              inputRanges={[]}
              showDateDisplay={false}
              retainEndDateOnFirstSelection={false}
              maxDate={new Date()}
              minDate={new Date("2022-1-1")}
            />
          </div>
        )}
        <div className={styles.buttonWrapper}>
        {(hasDateRange === true && hasDatePicker === true && dateStyle === true) ? (
          <Button
            variant="outlined"
            onClick={styleChanger}
          >
            DatePicker
          </Button>
        ) : (hasDatePicker === true && hasDateRange === true && dateStyle === false) && (
          <Button
            variant="outlined"
            onClick={styleChanger}
          >
            DateRange
          </Button>
        )}
          <Button
            variant="contained"
            color="greenBtn"
            onClick={onAccept}
          >
            Accept
          </Button>
        </div>
      </Box>
    </Modals>
  );
}
