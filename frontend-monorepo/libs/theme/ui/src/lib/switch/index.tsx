import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { CustomSelectedSwitch } from './styled';
import { FC } from 'react';
import { ISwitch } from './model';

const ZionSwitch: FC<ISwitch> = ({ label, callback, isChecked, isDisabled }) => {
  return (
    <FormGroup>
      <FormControlLabel
        control={
          <CustomSelectedSwitch
            onChange={(e) => callback((e.target as HTMLInputElement).checked)}
          />
        }
        label={label}
        checked={isChecked}
        disabled={isDisabled}
      />
    </FormGroup>
  );
};

export default ZionSwitch;
