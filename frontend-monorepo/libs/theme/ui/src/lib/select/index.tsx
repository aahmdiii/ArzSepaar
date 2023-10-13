import React, { FC } from 'react';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import { CustomSelected, MenuItems, MenuProps } from './styled';
import { IOptionItem, ISelectBox } from './model';
import ArrowBottom from '@new-zion/assets/svg/arrow-bottom.svg';

const ArrowIcon = (props: object) => (
  <SvgIcon {...props}>
    <ArrowBottom />
  </SvgIcon>
);

const ZionSelect: FC<ISelectBox> = ({ options, value, callback }) => {
  return (
    <Box minWidth={'200px'}>
      <Grid item sm={12} md={4}>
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
    </Box>
  );
};

export default ZionSelect;
