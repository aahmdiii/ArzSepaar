import styled from '@mui/material/styles/styled';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
// @ts-ignore
import CheckedIcon from '../../../../../assets/src/svg/check-icon.svg?url';
import { CustomColor } from '@mui/material/styles/createPalette';

export const CustomSelected = styled(Select)(({ theme }) => ({
  '& .MuiInputBase-input': {
    padding: '10px',
  },

  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme.palette.secondary as CustomColor)['600'],
    borderRadius: '8px',
  },

  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme.palette.secondary as CustomColor)['600'],
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme.palette.secondary as CustomColor)['600'],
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
    color: (theme.palette.success as CustomColor)['400'],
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
