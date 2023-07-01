import { Select, styled } from '@mui/material';

export const CustomSelected = styled(Select)(() => ({
  '& .MuiInputBase-input': {
    padding: '10px',
  },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#aadcac',
  },
}));

export default CustomSelected;
