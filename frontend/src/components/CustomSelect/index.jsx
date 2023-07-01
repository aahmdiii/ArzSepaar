import React from 'react';
import PropTypes from 'prop-types';
import {
  FormControl, Grid, MenuItem,
} from '@mui/material';
import { CustomSelected } from './styled';
import { ReactComponent as IconBottom } from '../../media/svg/arrow-bottom.svg';

function CustomSelect({
  options, value, onChange,
}) {
  return (
    <Grid item xs={12} sm={4}>
      <FormControl fullWidth>
        <CustomSelected
          fullWidth
          IconComponent={IconBottom}
          sx={{ svg: { width: '25px', height: '25px', top: '20%' } }}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          displayEmpty
          inputProps={{ 'aria-label': 'Without label' }}
        >
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </CustomSelected>
      </FormControl>
    </Grid>
  );
}

export default CustomSelect;

CustomSelect.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
    }),
  ).isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
};

CustomSelect.defaultProps = {
  value: null,
};
