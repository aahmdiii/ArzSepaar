import { Select, styled, MenuItem } from '@mui/material';
import checkedIcon from '../../media/svg/check-mark.svg';

export const CustomSelected = styled(Select)(() => ({
  '& .MuiInputBase-input': {
    padding: '10px',
  },

  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e5e7eb',
    borderRadius: '8px',
  },

  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e5e7eb',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e5e7eb',
  },
}));

export const MenuItems = styled(MenuItem)(() => ({
  '&.Mui-selected': {
    color: '#65B567',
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
    background: `url(${checkedIcon}) no-repeat center center`,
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
