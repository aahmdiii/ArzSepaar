import { styled, TextField } from '@mui/material';

export const CustomTextField = styled(TextField)(() => ({
  '& .MuiInputBase-input': {
    padding: '10px',
    backgroundColor: '#f3f4f6',
  },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#aadcac',
  },
}));

export default CustomTextField;
