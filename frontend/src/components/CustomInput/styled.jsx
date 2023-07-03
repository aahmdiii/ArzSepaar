import { styled, TextField } from '@mui/material';

export const CustomTextField = styled(TextField)(() => ({
  '& .MuiInputBase-input': {
    padding: '10px',
    backgroundColor: '#f3f4f6',
    borderRadius: '8px',
  },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#aadcac',
    border: 'none',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    border: 'none',
    borderRadius: '11px',
  },
}));

export default CustomTextField;
