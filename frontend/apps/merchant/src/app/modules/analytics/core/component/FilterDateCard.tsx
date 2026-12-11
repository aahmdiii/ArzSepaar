import React, {FC} from 'react';
import Button from '@mui/material/Button';
import {colors} from '@new-arzsepaar/theme-ui';

export interface IFilterDateCard {
  callback: () => void,
  label: string,
  isActive: boolean
}

const FilterDateCard: FC<IFilterDateCard> = ({callback, label, isActive}) => {
  return (
    <Button
      variant="outlined"
      sx={{
        color: isActive ? `${(colors.primary['main'])} !important` : `${colors.tertiary['400']}`,
        marginTop: 0,
        borderColor: isActive ? `${(colors.primary['main'])} !important` : `${colors.tertiary['400']}`
      }}
      onClick={callback}
    >
      {label}
    </Button>
  );
}

export default FilterDateCard;
