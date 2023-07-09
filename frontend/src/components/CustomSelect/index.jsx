import React from 'react';
import PropTypes from 'prop-types';
import {
  FormControl, Grid,
} from '@mui/material';
import { CustomSelected, MenuProps, MenuItems } from './styled';
import { ReactComponent as IconBottom } from '../../media/svg/Arrow-down.svg';

function CustomSelect({
  options, value, onChange,
}) {
  return (
    <Grid item xs={12} sm={4}>
      <FormControl fullWidth>
        <CustomSelected
          fullWidth
          IconComponent={IconBottom}
          sx={{ svg: { width: '15px', height: '15px', top: '35%' } }}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          displayEmpty
          MenuProps={MenuProps}
        >
          {options.map((option) => (
            <MenuItems key={option.value} value={option.value}>
              {option.label}
            </MenuItems>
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
