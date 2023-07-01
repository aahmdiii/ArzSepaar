import React from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faCircle } from '@fortawesome/free-solid-svg-icons';
import { StyledCheckbox, StyledFormControlLabel } from './styled';

export default function CheckBox({ checked, onChange, label }) {
  return (
    <div>
      <StyledFormControlLabel
        control={(
          <StyledCheckbox
            checked={checked}
            id={`checkbox-${label}`}
            name={`checkbox-${label}`}
            onChange={onChange}
            icon={<FontAwesomeIcon icon={faCircle} size="xl" />}
            checkedIcon={<FontAwesomeIcon icon={faCheckCircle} size="xl" />}
          />
      )}
        label={label}
      />
    </div>
  );
}

CheckBox.propTypes = {
  onChange: PropTypes.func.isRequired,
  checked: PropTypes.bool.isRequired,
  label: PropTypes.string.isRequired,
};
