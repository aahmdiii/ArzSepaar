import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { CustomSelectedSwitch } from './styled';
import { FC } from 'react';
import { ISwitch } from './model';

const CustomSwitch: FC<ISwitch> = ({ label, callback, checked, disabled }) => {
  return (
    <FormGroup>
      <FormControlLabel
        control={
          <CustomSelectedSwitch
            onChange={(e) => callback((e.target as HTMLInputElement).checked)}
          />
        }
        label={label}
        checked={checked}
        disabled={disabled}
      />
    </FormGroup>
  );
};

export default CustomSwitch;
