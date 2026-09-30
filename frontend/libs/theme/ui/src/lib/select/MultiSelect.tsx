import React, { FC } from 'react';
import {
  CustomInputLabel,
  CustomMultiSelected,
  CustomSelected,
} from './styled';
import Checkbox from '@mui/material/Checkbox';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import ArrowBottom from '@new-arzsepaar/assets/svg/arrow-bottom.svg';
import SvgIcon from '@mui/material/SvgIcon';

type optionType = {
  label: string,
  value: string
}

type MultiSelectProps = {
  options: optionType[];
  selectedStatus: string[],
  setSelectedStatus: React.Dispatch<React.SetStateAction<string[]>>
};

const ArrowIcon = (props: object) => (
  <SvgIcon {...props}>
    <ArrowBottom />
  </SvgIcon>
);


const MultiSelect: FC<MultiSelectProps> = ({ options, selectedStatus, setSelectedStatus }) => {
  const isAllSelected =
    options.length > 0 && selectedStatus.length === options.length;

  const handleChange = (event:any) => {
    const value = event.target.value;
    if (value[value.length - 1] === '') {
      // @ts-ignore
      setSelectedStatus(selectedStatus.length === options.length ? [] : options.map((item) => item.value));
      return;
    }
    setSelectedStatus(value);
  };

  return (
    <Box minWidth={'200px'}>
      <FormControl fullWidth>
        {selectedStatus.length === 0 && <CustomInputLabel >Please select one item</CustomInputLabel>}
        <CustomSelected
          multiple
          value={selectedStatus}
          onChange={handleChange}
          placeholder="Please Select"
          IconComponent={ArrowIcon}
          renderValue={(selectedStatus:any) => selectedStatus.join(',')}
        >
          <CustomMultiSelected
            value={''}
            selected={true}
            autoFocus={true}
            sx={{ flexDirection: 'row-reverse', paddingRight: 0 }}
          >
            <ListItemIcon>
              <Checkbox
                checked={isAllSelected}
                indeterminate={
                  selectedStatus.length > 0 && selectedStatus.length < options.length
                }
              />
            </ListItemIcon>
            <ListItemText primary="Select All" />
          </CustomMultiSelected>
          {options.map((option) => (
            <CustomMultiSelected key={option.label} value={option.value}>
              <ListItemText primary={option.label} />
            </CustomMultiSelected>
          ))}
        </CustomSelected>
      </FormControl>
    </Box>
  );
};

export default MultiSelect;
