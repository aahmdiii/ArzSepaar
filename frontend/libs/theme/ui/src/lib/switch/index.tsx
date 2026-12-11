import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { CustomSelectedSwitch } from './styled';
import { FC } from 'react';
import { ISwitch } from './model';

const ArzSepaarSwitch: FC<ISwitch> = ({
  label,
  callback,
  isChecked = false,
  isDisabled = false,
  value,
}) => {
  return (
    <FormGroup>
      <FormControlLabel
        control={
          <CustomSelectedSwitch
            onChange={(e) => callback((e.target as HTMLInputElement).checked)}
          />
        }
        sx={{
          margin: 0,
        }}
        value={value}
        label={label}
        checked={isChecked}
        labelPlacement="start"
        disabled={isDisabled}
      />
    </FormGroup>
  );
};
ArzSepaarSwitch.displayName = 'ArzSepaarSwitch';
export default ArzSepaarSwitch;
