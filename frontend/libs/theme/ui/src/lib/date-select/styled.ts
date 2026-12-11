import { styled } from '@mui/material/styles';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
import FilledInput from '@mui/material/FilledInput';
import Button from '@mui/material/Button';

export const DatePickerSelect = styled(Box)(({ theme }) => ({
  '& .rmdp-wrapper': {
    backgroundColor: 'transparent !important',
    boxShadow: 'unset !important',
  },
  '& .start': {
    backgroundColor: `${theme.palette.success.main} !important`,
    color: 'white !important',
    borderRadius: '8px !important',
    borderTopRightRadius: '0px !important',
    borderBottomRightRadius: '0px !important',
  },
  '& .end': {
    backgroundColor: `${theme.palette.success.main} !important`,
    color: 'white !important',
    borderRadius: '8px !important',
    borderTopLeftRadius: '0px !important',
    borderBottomLeftRadius: '0px !important',
  },
  '& .green .rmdp-range': {
    backgroundColor: (theme.palette.secondary as ArzSepaarColor)[700],
    color: 'black',
    boxShadow: 'unset',
  },
  '& .rmdp-today span': {
    background: 'unset !important',
    color: 'black',
  },
  '& .rmdp-range-hover': {
    backgroundColor: `${
      (theme.palette.secondary as ArzSepaarColor)[700]
    } !important`,
    color: 'black !important',
  },
  '& .rmdp-week-day': {
    color: (theme.palette.tertiary as ArzSepaarColor)[100],
    fontWeight: '600',
    fontSize: '10px'
  },
}));

export const PopoverDateContent = styled(Box)(({ theme }) => ({
  borderRadius: '8px',
  paddingTop: '10px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)[800],
  backgroundColor: theme.palette.secondary.main,
}));

export const DatePickerInputBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)[100],
  borderRadius: 8,
  padding: 3,
  border: '1px solid',
  borderColor: theme.palette.success.main,
}));

export const DatePickerInput = styled(FilledInput)(({ theme }) => ({
  backgroundColor: `${(theme.palette.secondary as ArzSepaarColor)[100]} !important`,
  maxWidth: '110px',
  '& .MuiInputBase-input.Mui-disabled': {
    WebkitTextFillColor: ' black',
  },
  '& .MuiInputBase-input': {
    paddingTop: '14px',
    paddingBottom: '0',
    paddingLeft: '0',
  },
  fontWeight: '500',
}));

export const ShowDateButton = styled(Button)(({ theme }) => ({
  textAlign: 'left',
  marginTop: 0,
  width: '100%',
  borderRadius: 8,
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)[600],
  padding: '7px 0 7px 0',
  color: 'black',
  display: 'unset',
}));
