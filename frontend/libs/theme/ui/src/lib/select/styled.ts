import styled from '@mui/material/styles/styled';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
// @ts-ignore
import CheckedIcon from '../../../../../assets/src/svg/check-icon.svg?url';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

export const CustomSelected = styled(Select)(({ theme }) => ({
  '& .MuiInputBase-input': {
    padding: '10px',
  },

  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme.palette.secondary as ArzSepaarColor)['600'],
    borderRadius: '8px',
  },

  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme.palette.secondary as ArzSepaarColor)['600'],
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme.palette.secondary as ArzSepaarColor)['600'],
  },
  '& svg': {
    width: '15px',
    height: '15px',
    top: '35%',
  },
}));

export const MenuItems = styled(MenuItem)(({ theme }) => ({
  '&.Mui-selected': {
    background: 'transparent',
    color: (theme.palette.success as ArzSepaarColor)['400'],
  },
  '&.Mui-selected::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    right: '8px',
    transform: 'translateY(-50%)',
    width: '16px',
    height: '16px',
    display: 'block',
    background: `url(${CheckedIcon}) no-repeat center center`,
    backgroundSize: 'contain',
  },
}));

export const MenuProps = {
  PaperProps: {
    sx: {
      marginTop: '5px',
      boxShadow: 'none',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
    },
  },
};

export const CustomMultiSelected = styled(MenuItem)(() => ({
  '&.Mui-selected': {
    background: 'transparent',
  },
  '&.Mui-selected::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    right: '8px',
    transform: 'translateY(-50%)',
    width: '16px',
    height: '16px',
    display: 'block',
    background: `url(${CheckedIcon}) no-repeat center center`,
    backgroundSize: 'contain',
  },
}));

export const CustomInputLabel = styled(InputLabel)(() => ({
  transform: 'translate(14px, 10px) scale(1)',
  '&.Mui-focused': {
  color: 'black !important'
  }
}))