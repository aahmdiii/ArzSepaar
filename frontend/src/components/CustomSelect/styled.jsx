import { Select, styled } from '@mui/material';

export const CustomSelected = styled(Select)(() => ({
  '& .MuiInputBase-input': {
    padding: '10px',
  },

  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e5e7eb',
  },

  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e5e7eb',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e5e7eb',
  },
}));

export default CustomSelected;
