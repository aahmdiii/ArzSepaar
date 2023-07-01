import React from 'react';
import PropTypes from 'prop-types';
import { Grid } from '@mui/material';
import { CustomTextField } from './styled';

export default function CustomInput({ value, onChange, placeHolder }) {
  return (
    <Grid item xs={12} sm={4}>
      <CustomTextField
        value={value}
        variant="outlined"
        fullWidth
        onChange={(event) => onChange(event.target.value)}
        inputProps={{
          placeholder: placeHolder,
        }}
      />
    </Grid>
  );
}

CustomInput.propTypes = {
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  placeHolder: PropTypes.string.isRequired,
};
