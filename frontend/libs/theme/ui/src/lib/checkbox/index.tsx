import React, { FC } from 'react';
import Checkbox from '@mui/material/Checkbox';
import { CheckBoxSquare } from './styled';
import FormControlLabel from '@mui/material/FormControlLabel';
// @ts-ignore
import CheckIcon from '@new-zion/assets/svg/circle-check-solid1.svg';
// @ts-ignore
import CheckIconSquare from '@new-zion/assets/svg/check-icon.svg';
// @ts-ignore
import IconCircle from '@new-zion/assets/svg/circle-check-outlined.svg';
// @ts-ignore
import SquareIcon from '@new-zion/assets/svg/square-icon.svg';
import { ICheckBox } from './model';
import Box from '@mui/material/Box';

const FilledCheckbox = ({
  isChecked,
  callback,
  label,
  labelPlacement,
}: Pick<ICheckBox, 'isChecked' | 'callback' | 'label' | 'labelPlacement'>) => {
  return (
    <Box>
      <FormControlLabel
        sx={{ marginRight: 0 }}
        control={
          <Checkbox
            checked={isChecked}
            id={`checkbox-${label}`}
            name={`checkbox-${label}`}
            onChange={(e) => callback((e.target as HTMLInputElement).checked)}
            disableRipple
            icon={<IconCircle />}
            checkedIcon={<CheckIcon />}
          />
        }
        labelPlacement={labelPlacement}
        label={label}
      />
    </Box>
  );
};

const OutlinedCheckbox = ({
  isChecked,
  callback,
  label,
  value,
}: Pick<ICheckBox, 'isChecked' | 'callback' | 'label' | 'value'>) => {
  return (
    <Box display={'flex'} alignItems={'center'}>
      <CheckBoxSquare
        checked={isChecked}
        name={`checkbox-${label}`}
        onChange={(e) => callback((e.target as HTMLInputElement).checked)}
        disableRipple
        icon={<SquareIcon />}
        checkedIcon={<CheckIconSquare />}
        value={value}
      />
    </Box>
  );
};
const ZionCheckbox: FC<ICheckBox> = (props) => {
  return props.variant === 'filled'
    ? FilledCheckbox(props)
    : OutlinedCheckbox(props);
};

ZionCheckbox.displayName = 'ZionCheckbox';

export default ZionCheckbox;
