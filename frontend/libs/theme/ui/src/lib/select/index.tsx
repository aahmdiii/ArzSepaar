import React, { FC } from 'react';
import FormControl from '@mui/material/FormControl';
import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import { CustomSelected, MenuItems, MenuProps } from './styled';
import { IOptionItem, ISelectBox } from './model';
// @ts-ignore
import ArrowBottom from '@new-arzsepaar/assets/svg/arrow-bottom.svg';

const ArrowIcon = (props: object) => (
  <SvgIcon {...props}>
    <ArrowBottom />
  </SvgIcon>
);

const ArzSepaarSelect: FC<ISelectBox> = ({ options, value, callback, isDisable = false, multiSelect = false }) => {
  return (
    <Box minWidth={'200px'}>
      <FormControl fullWidth>
        <CustomSelected
          fullWidth
          IconComponent={ArrowIcon}
          value={value}
          onChange={(e) => callback((e.target as HTMLInputElement).value)}
          displayEmpty
          MenuProps={MenuProps}
          disabled={isDisable}
          multiple={multiSelect}
          placeholder="Please Select"
        >
          {options.map((option: IOptionItem) => (
            <MenuItems key={option.value} value={option.value}>
              {option.label}
            </MenuItems>
          ))}
        </CustomSelected>
      </FormControl>
    </Box>
  );
};

export default ArzSepaarSelect;
