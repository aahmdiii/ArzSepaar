import React, { FC } from 'react';
import Checkbox from '@mui/material/Checkbox';
import { CheckBoxSquare } from './styled';
import FormControlLabel from '@mui/material/FormControlLabel';
import CheckIcon from '@new-zion/assets/svg/circle-check-solid1.svg';
import CheckIconSquare from '@new-zion/assets/svg/check-icon.svg';
import IconCircle from '@new-zion/assets/svg/circle-check-outlined.svg';
import SquareIcon from '@new-zion/assets/svg/square-icon.svg';
import { ICheckBox } from './model';

const CustomCheckBox: FC<ICheckBox> = ({ checked, callback, label }) => {
  return (
    <div>
      <FormControlLabel
        control={
          <Checkbox
            checked={checked}
            id={`checkbox-${label}`}
            name={`checkbox-${label}`}
            onChange={(e) => callback((e.target as HTMLInputElement).checked)}
            disableRipple
            icon={<IconCircle />}
            checkedIcon={<CheckIcon />}
          />
        }
        label={label}
      />
    </div>
  );
};

const SquareCheckbox: FC<ICheckBox> = ({ checked, callback, label }) => {
  return (
    <CheckBoxSquare
      checked={checked}
      onChange={(e) => callback((e.target as HTMLInputElement).checked)}
      disableRipple
      icon={<SquareIcon />}
      checkedIcon={<CheckIconSquare />}
    />
  );
};

export { SquareCheckbox, CustomCheckBox };
