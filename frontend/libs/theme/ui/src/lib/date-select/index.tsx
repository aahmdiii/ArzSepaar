import React, { FC } from 'react';
import {
  DatePickerInput,
  DatePickerInputBox,
  DatePickerSelect,
  PopoverDateContent,
  ShowDateButton,
} from './styled';
import moment from 'moment/moment';
import { DateInputType } from './model';
import ArrowBottom from '@new-arzsepaar/assets/svg/arrow-bottom.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import { Calendar } from 'react-multi-date-picker';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import 'react-multi-date-picker/styles/colors/green.css';
import Divider from '@mui/material/Divider';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import CalendarGreen from '@new-arzsepaar/assets/svg/calendar-green.svg';
import Typography from '@mui/material/Typography';

const weekDays = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

const DateSelect: FC<DateInputType> = ({
  applySelectDatePicker,
  resetSelectDatePicker,
  setDatePicker,
  datePickerVal,
}) => {
  const [openPopup, setOpenPopup] = React.useState<HTMLButtonElement | null>(
    null
  );
  const openPopupAction = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenPopup(event.currentTarget);
  };
  const closePopupAction = () => {
    setOpenPopup(null);
  };
  const open = Boolean(openPopup);
  const showDateRange = () => {
    if (datePickerVal.length > 1) {
      return (
        <Typography variant="xxSmallSemiBold">
          {moment(datePickerVal[0].toString()).format('MMMM D, YYYY')} -
          {moment(datePickerVal[1].toString()).format('MMMM D, YYYY')}
        </Typography>
      );
    }
    return (
      <Typography variant="xxSmallSemiBold">
        MM DD, YYYY - MM DD, YYYY
      </Typography>
    );
  };

  const showDatePickerInput = (value: any, title: string) => {
    return (
      <DatePickerInputBox>
        <Box display={'flex'}>
          <SvgIcon sx={{ width: '25px', height: '25px' }}>
            <CalendarGreen />
          </SvgIcon>
        </Box>
        <Box>
          <FormControl fullWidth variant="filled">
            <InputLabel sx={{ transform: 'translate(1px, 0px) scale(0.90)' }}>
              <Typography variant="xxxSmallSemiBold">{title}</Typography>
            </InputLabel>
            <DatePickerInput
              value={value ? value.toString() : 'YYYY/MM/DD'}
              disableUnderline
              disabled
            />
          </FormControl>
        </Box>
      </DatePickerInputBox>
    );
  };
  return (
    <>
      <ShowDateButton onClick={openPopupAction}>
        <Box paddingLeft={1}>{showDateRange()}</Box>
      </ShowDateButton>
      <Popover
        disableScrollLock={true}
        open={open}
        anchorEl={openPopup}
        onClose={closePopupAction}
        elevation={0}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        sx={{ marginTop: '5px' }}
      >
        <PopoverDateContent>
          <Box
            display="flex"
            flexDirection={{ xs: 'column', md: 'row'}}
            gap={1}
            paddingX={1.5}
            mb={2}
          >
            {showDatePickerInput(datePickerVal[0], 'From')}
            {showDatePickerInput(datePickerVal[1], 'To')}
          </Box>
          <Divider />
          <DatePickerSelect>
            <Box
              borderColor={(theme) =>
                (theme.palette.secondary as ArzSepaarColor)[800]
              }
            >
              <Box paddingX={2} display={'flex'} justifyContent={'center'}>
                <Calendar
                  value={datePickerVal}
                  range
                  rangeHover
                  onChange={setDatePicker as any}
                  className={'green'}
                  showOtherDays
                  weekDays={weekDays}
                />
              </Box>
              <Divider />
              <Box display={'flex'} gap={1} px={2} pb={2}>
                <Button variant={'contained'} onClick={()=> {applySelectDatePicker(); setOpenPopup(null)}}>
                  Apply
                </Button>
                <Button variant={'text'} onClick={resetSelectDatePicker}>
                  Reset
                </Button>
              </Box>
            </Box>
          </DatePickerSelect>
        </PopoverDateContent>
      </Popover>
    </>
  );
};

DateSelect.defaultProps = {
  datePickerVal: [],
};

DateSelect.displayName = 'DateSelect';

export default DateSelect;
