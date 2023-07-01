import { styled, Checkbox, FormControlLabel } from '@mui/material';

export const StyledCheckbox = styled(Checkbox)(() => ({
  padding: 0,
  color: '#f3f4f6',
  '&.Mui-checked': {
    color: '#65b567',
    padding: 0,
  },
  '&.MuiCheckbox': {
    padding: 0,
  },
}));
export const StyledFormControlLabel = styled(FormControlLabel)(() => ({
  cursor: 'pointer',
  '& .MuiFormControlLabel-label': {
    fontSize: '12px',
    fontWeight: 600,
    color: '#94a3b8',
    marginLeft: '6px',
  },
}));
