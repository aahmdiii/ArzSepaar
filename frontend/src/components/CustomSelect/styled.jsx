import { Select, styled } from '@mui/material';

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
