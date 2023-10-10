import React, { FC } from 'react';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import SvgIcon from '@mui/material/SvgIcon';
import { CustomSelected, MenuItems, MenuProps } from './styled';
import { IOptionItem, ISelectBox } from './model';
import ArrowBottom from '@new-zion/assets/svg/arrow-bottom.svg';

const ArrowIcon = (props: object) => (
  <SvgIcon {...props}>
    <ArrowBottom />
  </SvgIcon>
);

const CustomSelect: FC<ISelectBox> = ({ options, value, callback }) => {
  return (
    <div>
      <Grid item xs={12} sm={4}>
        <FormControl fullWidth>
          <CustomSelected
            fullWidth
            IconComponent={ArrowIcon}
            value={value}
            onChange={(e) => callback((e.target as HTMLInputElement).value)}
            displayEmpty
            MenuProps={MenuProps}
          >
            {options.map((option: IOptionItem) => (
              <MenuItems key={option.value} value={option.value}>
                {option.label}
              </MenuItems>
            ))}
          </CustomSelected>
        </FormControl>
      </Grid>
    </div>
  );
};

export default CustomSelect;
